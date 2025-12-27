"""Query execution service with secure credential handling."""

import time
import asyncio
from typing import Optional, List, Any, Tuple
from datetime import datetime
from decimal import Decimal
from uuid import UUID

import structlog
from sqlalchemy.ext.asyncio import AsyncSession

from sql2ai_api.models.connection import Connection, DatabaseType
from sql2ai_api.security.encryption import EncryptionService

logger = structlog.get_logger()


class QueryResult:
    """Result of a query execution."""

    def __init__(
        self,
        columns: List[str],
        rows: List[List[Any]],
        row_count: int,
        duration_ms: float,
        rows_affected: Optional[int] = None,
        error: Optional[str] = None,
    ):
        self.columns = columns
        self.rows = rows
        self.row_count = row_count
        self.duration_ms = duration_ms
        self.rows_affected = rows_affected
        self.error = error
        self.success = error is None

    def to_dict(self) -> dict:
        return {
            "columns": self.columns,
            "rows": self.rows,
            "row_count": self.row_count,
            "duration_ms": self.duration_ms,
            "rows_affected": self.rows_affected,
            "error": self.error,
            "success": self.success,
        }


class QueryService:
    """Service for executing queries against user databases."""

    def __init__(self, encryption_service: Optional[EncryptionService] = None):
        """Initialize query service.

        Args:
            encryption_service: Optional encryption service for credential decryption
        """
        self._encryption = encryption_service or EncryptionService()

    async def execute_query(
        self,
        connection: Connection,
        sql: str,
        user_id: str,
        tenant_id: str,
        parameters: Optional[dict] = None,
        max_rows: int = 1000,
        timeout_seconds: int = 30,
    ) -> QueryResult:
        """Execute a SQL query against a database connection.

        Args:
            connection: Database connection model
            sql: SQL query to execute
            user_id: ID of user making the request
            tenant_id: Tenant ID for credential access
            parameters: Optional query parameters
            max_rows: Maximum rows to return
            timeout_seconds: Query timeout

        Returns:
            QueryResult with results or error
        """
        try:
            password = await self._get_decrypted_password(connection, user_id, tenant_id)
        except Exception as e:
            return QueryResult(
                columns=[],
                rows=[],
                row_count=0,
                duration_ms=0,
                error=f"Credential error: {str(e)}",
            )

        logger.info(
            "executing_query",
            connection_id=str(connection.id),
            db_type=connection.db_type.value,
            user_id=user_id,
            sql_length=len(sql),
        )

        start_time = time.time()

        try:
            if connection.db_type == DatabaseType.POSTGRESQL:
                result = await self._execute_postgresql(
                    connection, password, sql, parameters, max_rows, timeout_seconds
                )
            elif connection.db_type == DatabaseType.SQLSERVER:
                result = await self._execute_sqlserver(
                    connection, password, sql, parameters, max_rows, timeout_seconds
                )
            else:
                return QueryResult(
                    columns=[],
                    rows=[],
                    row_count=0,
                    duration_ms=(time.time() - start_time) * 1000,
                    error=f"Unsupported database type: {connection.db_type}",
                )

            duration_ms = (time.time() - start_time) * 1000
            result.duration_ms = duration_ms

            logger.info(
                "query_executed",
                connection_id=str(connection.id),
                duration_ms=duration_ms,
                row_count=result.row_count,
                success=result.success,
            )

            return result

        except asyncio.TimeoutError:
            duration_ms = (time.time() - start_time) * 1000
            logger.warning(
                "query_timeout",
                connection_id=str(connection.id),
                timeout_seconds=timeout_seconds,
            )
            return QueryResult(
                columns=[],
                rows=[],
                row_count=0,
                duration_ms=duration_ms,
                error=f"Query timed out after {timeout_seconds} seconds",
            )

        except Exception as e:
            duration_ms = (time.time() - start_time) * 1000
            logger.error(
                "query_error",
                connection_id=str(connection.id),
                error=str(e),
            )
            return QueryResult(
                columns=[],
                rows=[],
                row_count=0,
                duration_ms=duration_ms,
                error=str(e),
            )

    async def _execute_postgresql(
        self,
        connection: Connection,
        password: str,
        sql: str,
        parameters: Optional[dict],
        max_rows: int,
        timeout_seconds: int,
    ) -> QueryResult:
        """Execute query against PostgreSQL database."""
        import psycopg2
        import psycopg2.extras

        conn = psycopg2.connect(
            host=connection.host,
            port=connection.port,
            database=connection.database,
            user=connection.username,
            password=password,
            connect_timeout=min(timeout_seconds, 30),
        )

        try:
            # Set statement timeout
            with conn.cursor() as setup_cursor:
                setup_cursor.execute(f"SET statement_timeout = '{timeout_seconds * 1000}'")

            cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

            # Execute with parameters if provided
            if parameters:
                cursor.execute(sql, parameters)
            else:
                cursor.execute(sql)

            # Check if this was a SELECT query (has results)
            if cursor.description:
                columns = [desc[0] for desc in cursor.description]
                rows_raw = cursor.fetchmany(max_rows)

                # Convert rows to JSON-serializable format
                rows = []
                for row in rows_raw:
                    converted_row = []
                    for col in columns:
                        value = row[col]
                        converted_row.append(self._convert_value(value))
                    rows.append(converted_row)

                row_count = len(rows)

                # Check if there are more rows
                if len(rows_raw) == max_rows:
                    # There might be more rows
                    extra = cursor.fetchone()
                    if extra:
                        row_count = -1  # Indicate truncated

                return QueryResult(
                    columns=columns,
                    rows=rows,
                    row_count=row_count,
                    duration_ms=0,  # Will be set by caller
                    rows_affected=cursor.rowcount if cursor.rowcount >= 0 else None,
                )
            else:
                # Non-SELECT query (INSERT, UPDATE, DELETE, etc.)
                conn.commit()
                return QueryResult(
                    columns=[],
                    rows=[],
                    row_count=0,
                    duration_ms=0,
                    rows_affected=cursor.rowcount if cursor.rowcount >= 0 else None,
                )

        finally:
            conn.close()

    async def _execute_sqlserver(
        self,
        connection: Connection,
        password: str,
        sql: str,
        parameters: Optional[dict],
        max_rows: int,
        timeout_seconds: int,
    ) -> QueryResult:
        """Execute query against SQL Server database."""
        try:
            import pyodbc
        except ImportError:
            return QueryResult(
                columns=[],
                rows=[],
                row_count=0,
                duration_ms=0,
                error="pyodbc is required for SQL Server query execution",
            )

        conn_str = (
            f"DRIVER={{ODBC Driver 18 for SQL Server}};"
            f"SERVER={connection.host},{connection.port};"
            f"DATABASE={connection.database};"
            f"UID={connection.username};"
            f"PWD={password};"
            f"TrustServerCertificate={'Yes' if connection.trust_server_certificate else 'No'};"
            f"Encrypt={'Yes' if connection.encrypt else 'No'};"
        )

        conn = pyodbc.connect(conn_str, timeout=timeout_seconds)

        try:
            cursor = conn.cursor()

            # Execute with parameters if provided
            if parameters:
                # Convert dict parameters to positional for pyodbc
                cursor.execute(sql, list(parameters.values()))
            else:
                cursor.execute(sql)

            # Check if this was a SELECT query
            if cursor.description:
                columns = [desc[0] for desc in cursor.description]
                rows_raw = cursor.fetchmany(max_rows)

                # Convert rows to JSON-serializable format
                rows = []
                for row in rows_raw:
                    converted_row = []
                    for i, value in enumerate(row):
                        converted_row.append(self._convert_value(value))
                    rows.append(converted_row)

                row_count = len(rows)

                # Check if there are more rows
                if len(rows_raw) == max_rows:
                    extra = cursor.fetchone()
                    if extra:
                        row_count = -1  # Indicate truncated

                return QueryResult(
                    columns=columns,
                    rows=rows,
                    row_count=row_count,
                    duration_ms=0,
                    rows_affected=cursor.rowcount if cursor.rowcount >= 0 else None,
                )
            else:
                # Non-SELECT query
                conn.commit()
                return QueryResult(
                    columns=[],
                    rows=[],
                    row_count=0,
                    duration_ms=0,
                    rows_affected=cursor.rowcount if cursor.rowcount >= 0 else None,
                )

        finally:
            conn.close()

    def _convert_value(self, value: Any) -> Any:
        """Convert a database value to JSON-serializable format."""
        if value is None:
            return None
        if isinstance(value, (str, int, float, bool)):
            return value
        if isinstance(value, Decimal):
            return float(value)
        if isinstance(value, (datetime,)):
            return value.isoformat()
        if isinstance(value, (bytes, bytearray)):
            return value.hex()
        if isinstance(value, UUID):
            return str(value)
        if isinstance(value, (list, tuple)):
            return [self._convert_value(v) for v in value]
        if isinstance(value, dict):
            return {k: self._convert_value(v) for k, v in value.items()}
        # Fallback to string representation
        return str(value)

    async def validate_query(
        self,
        connection: Connection,
        sql: str,
        user_id: str,
        tenant_id: str,
    ) -> Tuple[bool, List[dict], List[dict]]:
        """Validate SQL syntax without executing.

        Returns:
            Tuple of (is_valid, errors, warnings)
        """
        # For now, do a simple EXPLAIN to validate syntax
        try:
            password = await self._get_decrypted_password(connection, user_id, tenant_id)
        except Exception as e:
            return False, [{"message": f"Credential error: {str(e)}"}], []

        errors = []
        warnings = []

        try:
            if connection.db_type == DatabaseType.POSTGRESQL:
                import psycopg2

                conn = psycopg2.connect(
                    host=connection.host,
                    port=connection.port,
                    database=connection.database,
                    user=connection.username,
                    password=password,
                    connect_timeout=10,
                )

                try:
                    cursor = conn.cursor()
                    # Use EXPLAIN to validate without executing
                    cursor.execute(f"EXPLAIN {sql}")
                    cursor.fetchall()
                    return True, [], []
                except psycopg2.Error as e:
                    return False, [{"message": str(e), "code": e.pgcode}], []
                finally:
                    conn.close()

            elif connection.db_type == DatabaseType.SQLSERVER:
                import pyodbc

                conn_str = (
                    f"DRIVER={{ODBC Driver 18 for SQL Server}};"
                    f"SERVER={connection.host},{connection.port};"
                    f"DATABASE={connection.database};"
                    f"UID={connection.username};"
                    f"PWD={password};"
                    f"TrustServerCertificate={'Yes' if connection.trust_server_certificate else 'No'};"
                    f"Encrypt={'Yes' if connection.encrypt else 'No'};"
                )

                conn = pyodbc.connect(conn_str, timeout=10)

                try:
                    cursor = conn.cursor()
                    # Use SET PARSEONLY to validate without executing
                    cursor.execute("SET PARSEONLY ON")
                    cursor.execute(sql)
                    cursor.execute("SET PARSEONLY OFF")
                    return True, [], []
                except pyodbc.Error as e:
                    return False, [{"message": str(e)}], []
                finally:
                    conn.close()

            else:
                return False, [{"message": f"Unsupported database type: {connection.db_type}"}], []

        except Exception as e:
            return False, [{"message": str(e)}], []

    async def get_execution_plan(
        self,
        connection: Connection,
        sql: str,
        user_id: str,
        tenant_id: str,
    ) -> dict:
        """Get the execution plan for a query.

        Returns:
            Execution plan as dictionary
        """
        try:
            password = await self._get_decrypted_password(connection, user_id, tenant_id)
        except Exception as e:
            return {"error": f"Credential error: {str(e)}"}

        try:
            if connection.db_type == DatabaseType.POSTGRESQL:
                import psycopg2
                import psycopg2.extras
                import json

                conn = psycopg2.connect(
                    host=connection.host,
                    port=connection.port,
                    database=connection.database,
                    user=connection.username,
                    password=password,
                    connect_timeout=10,
                )

                try:
                    cursor = conn.cursor()
                    # Get JSON execution plan with analyze
                    cursor.execute(f"EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) {sql}")
                    result = cursor.fetchone()
                    if result:
                        return {"plan": result[0], "dialect": "postgresql"}
                    return {"plan": None, "dialect": "postgresql"}
                finally:
                    conn.close()

            elif connection.db_type == DatabaseType.SQLSERVER:
                import pyodbc

                conn_str = (
                    f"DRIVER={{ODBC Driver 18 for SQL Server}};"
                    f"SERVER={connection.host},{connection.port};"
                    f"DATABASE={connection.database};"
                    f"UID={connection.username};"
                    f"PWD={password};"
                    f"TrustServerCertificate={'Yes' if connection.trust_server_certificate else 'No'};"
                    f"Encrypt={'Yes' if connection.encrypt else 'No'};"
                )

                conn = pyodbc.connect(conn_str, timeout=30)

                try:
                    cursor = conn.cursor()
                    # Enable showplan XML
                    cursor.execute("SET SHOWPLAN_XML ON")
                    cursor.execute(sql)
                    plan = cursor.fetchone()
                    cursor.execute("SET SHOWPLAN_XML OFF")

                    if plan:
                        return {"plan": plan[0], "dialect": "sqlserver", "format": "xml"}
                    return {"plan": None, "dialect": "sqlserver"}
                finally:
                    conn.close()

            else:
                return {"error": f"Unsupported database type: {connection.db_type}"}

        except Exception as e:
            return {"error": str(e)}

    async def _get_decrypted_password(
        self,
        connection: Connection,
        user_id: str,
        tenant_id: str,
    ) -> str:
        """Get decrypted password for a connection."""
        # Check tenant access
        if str(connection.tenant_id) != tenant_id:
            logger.warning(
                "credential_access_denied",
                user_id=user_id,
                user_tenant_id=tenant_id,
                connection_tenant_id=str(connection.tenant_id),
            )
            raise PermissionError("Access denied: tenant mismatch")

        if connection.encrypted_password and connection.encrypted_dek:
            password = await self._encryption.decrypt_for_tenant(
                tenant_id,
                connection.encrypted_password,
                connection.encrypted_dek,
            )
            return password

        raise ValueError("No password available for connection")
