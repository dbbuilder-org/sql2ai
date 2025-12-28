"""Schema service for database metadata extraction with secure credentials."""

import sys
from pathlib import Path
from typing import Optional, List, Any
from datetime import datetime
import hashlib
import time
from uuid import uuid4

import structlog
from sqlalchemy.ext.asyncio import AsyncSession

from sql2ai_api.models.connection import Connection, DatabaseType
from sql2ai_api.security.encryption import EncryptionService

logger = structlog.get_logger()

# Try to import schema_engine library for enhanced functionality
# This is optional - the library may not be available in Docker containers
SCHEMA_ENGINE_AVAILABLE = False
try:
    # Try different possible paths for the schema_engine library
    # In development: navigate up from services/ to repo root
    # In Docker: the library isn't available (that's fine)
    for parent_levels in [6, 5, 4, 3]:
        try:
            _schema_engine_path = Path(__file__).parents[parent_levels] / "libs" / "schema-engine" / "src"
            if _schema_engine_path.exists():
                sys.path.insert(0, str(_schema_engine_path))
                from schema_engine import SchemaAnalyzer, SchemaDiffer
                SCHEMA_ENGINE_AVAILABLE = True
                logger.info("schema_engine_available", path=str(_schema_engine_path))
                break
        except (IndexError, ImportError):
            continue
except Exception:
    # Schema engine not available - that's fine, we have inline implementations
    pass


class SchemaService:
    """Service for schema extraction and analysis with secure credential handling."""

    def __init__(self, encryption_service: Optional[EncryptionService] = None):
        """Initialize schema service.

        Args:
            encryption_service: Optional encryption service, creates default if not provided
        """
        self._encryption = encryption_service or EncryptionService()

    async def extract_schema(
        self,
        connection: Connection,
        user_id: str,
        tenant_id: str,
        db: AsyncSession,
        include_definitions: bool = True,
        include_row_counts: bool = False,
        schemas: Optional[List[str]] = None,
    ) -> dict:
        """Extract schema from a database connection.

        Args:
            connection: Database connection model
            user_id: ID of user making the request
            tenant_id: Tenant ID (for credential access)
            db: Database session
            include_definitions: Include procedure/view definitions
            include_row_counts: Include table row counts
            schemas: Specific schemas to extract

        Returns:
            DatabaseSchema as dictionary
        """
        password = await self._get_decrypted_password(connection, user_id, tenant_id)

        logger.info(
            "extracting_schema",
            connection_id=str(connection.id),
            db_type=connection.db_type.value,
            user_id=user_id,
        )

        if connection.db_type == DatabaseType.POSTGRESQL:
            return await self._extract_postgresql_schema(
                connection, password, include_definitions, include_row_counts, schemas
            )
        elif connection.db_type == DatabaseType.SQLSERVER:
            return await self._extract_sqlserver_schema(
                connection, password, include_definitions, include_row_counts, schemas
            )
        else:
            raise ValueError(f"Unsupported database type: {connection.db_type}")

    async def _extract_postgresql_schema(
        self,
        connection: Connection,
        password: str,
        include_definitions: bool,
        include_row_counts: bool,
        schemas: Optional[List[str]],
    ) -> dict:
        """Extract schema from PostgreSQL database."""
        import psycopg2
        import psycopg2.extras

        conn = psycopg2.connect(
            host=connection.host,
            port=connection.port,
            database=connection.database,
            user=connection.username,
            password=password,
            connect_timeout=30,
        )

        try:
            cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

            # Get server info
            cursor.execute("SELECT version()")
            version_row = cursor.fetchone()
            server_version = version_row["version"] if version_row else None

            # Build schema filter
            schema_filter = ""
            if schemas:
                schema_list = ", ".join(f"'{s}'" for s in schemas)
                schema_filter = f"AND table_schema IN ({schema_list})"
            else:
                schema_filter = "AND table_schema NOT IN ('pg_catalog', 'information_schema', 'pg_toast')"

            # Get tables
            cursor.execute(f"""
                SELECT
                    table_schema as schema_name,
                    table_name,
                    table_type
                FROM information_schema.tables
                WHERE table_type = 'BASE TABLE'
                {schema_filter}
                ORDER BY table_schema, table_name
            """)
            tables_raw = cursor.fetchall()

            tables = []
            for t in tables_raw:
                table_info = {
                    "schema": t["schema_name"],
                    "name": t["table_name"],
                    "type": "table",
                    "columns": [],
                    "primary_key": [],
                    "foreign_keys": [],
                    "indexes": [],
                }

                # Get columns for this table
                cursor.execute("""
                    SELECT
                        column_name,
                        data_type,
                        is_nullable,
                        column_default,
                        character_maximum_length,
                        numeric_precision,
                        numeric_scale
                    FROM information_schema.columns
                    WHERE table_schema = %s AND table_name = %s
                    ORDER BY ordinal_position
                """, (t["schema_name"], t["table_name"]))

                for col in cursor.fetchall():
                    table_info["columns"].append({
                        "name": col["column_name"],
                        "data_type": col["data_type"],
                        "nullable": col["is_nullable"] == "YES",
                        "default": col["column_default"],
                        "max_length": col["character_maximum_length"],
                        "precision": col["numeric_precision"],
                        "scale": col["numeric_scale"],
                    })

                # Get primary key
                cursor.execute("""
                    SELECT kcu.column_name
                    FROM information_schema.table_constraints tc
                    JOIN information_schema.key_column_usage kcu
                        ON tc.constraint_name = kcu.constraint_name
                        AND tc.table_schema = kcu.table_schema
                    WHERE tc.constraint_type = 'PRIMARY KEY'
                    AND tc.table_schema = %s
                    AND tc.table_name = %s
                    ORDER BY kcu.ordinal_position
                """, (t["schema_name"], t["table_name"]))
                table_info["primary_key"] = [r["column_name"] for r in cursor.fetchall()]

                # Get foreign keys
                cursor.execute("""
                    SELECT
                        kcu.column_name,
                        ccu.table_schema AS foreign_table_schema,
                        ccu.table_name AS foreign_table_name,
                        ccu.column_name AS foreign_column_name
                    FROM information_schema.table_constraints tc
                    JOIN information_schema.key_column_usage kcu
                        ON tc.constraint_name = kcu.constraint_name
                        AND tc.table_schema = kcu.table_schema
                    JOIN information_schema.constraint_column_usage ccu
                        ON ccu.constraint_name = tc.constraint_name
                    WHERE tc.constraint_type = 'FOREIGN KEY'
                    AND tc.table_schema = %s
                    AND tc.table_name = %s
                """, (t["schema_name"], t["table_name"]))

                for fk in cursor.fetchall():
                    table_info["foreign_keys"].append({
                        "column": fk["column_name"],
                        "references_schema": fk["foreign_table_schema"],
                        "references_table": fk["foreign_table_name"],
                        "references_column": fk["foreign_column_name"],
                    })

                # Get row count if requested
                if include_row_counts:
                    try:
                        cursor.execute(f"""
                            SELECT reltuples::bigint AS estimate
                            FROM pg_class
                            WHERE oid = %s::regclass
                        """, (f'"{t["schema_name"]}"."{t["table_name"]}"',))
                        row = cursor.fetchone()
                        table_info["row_count"] = row["estimate"] if row else None
                    except Exception:
                        table_info["row_count"] = None

                tables.append(table_info)

            # Get views
            cursor.execute(f"""
                SELECT
                    table_schema as schema_name,
                    table_name,
                    view_definition
                FROM information_schema.views
                WHERE 1=1
                {schema_filter}
                ORDER BY table_schema, table_name
            """)

            views = []
            for v in cursor.fetchall():
                view_info = {
                    "schema": v["schema_name"],
                    "name": v["table_name"],
                    "type": "view",
                }
                if include_definitions:
                    view_info["definition"] = v["view_definition"]
                views.append(view_info)

            # Get functions/procedures
            cursor.execute(f"""
                SELECT
                    n.nspname as schema_name,
                    p.proname as name,
                    pg_get_function_arguments(p.oid) as arguments,
                    pg_get_function_result(p.oid) as return_type,
                    CASE WHEN p.prokind = 'p' THEN 'procedure' ELSE 'function' END as type
                FROM pg_proc p
                JOIN pg_namespace n ON p.pronamespace = n.oid
                WHERE n.nspname NOT IN ('pg_catalog', 'information_schema')
                {schema_filter.replace('table_schema', 'n.nspname')}
                ORDER BY n.nspname, p.proname
            """)

            procedures = []
            functions = []
            for row in cursor.fetchall():
                obj = {
                    "schema": row["schema_name"],
                    "name": row["name"],
                    "arguments": row["arguments"],
                    "return_type": row["return_type"],
                }
                if row["type"] == "procedure":
                    procedures.append(obj)
                else:
                    functions.append(obj)

            # Get triggers
            cursor.execute(f"""
                SELECT
                    trigger_schema as schema_name,
                    trigger_name,
                    event_manipulation,
                    event_object_table,
                    action_timing
                FROM information_schema.triggers
                WHERE 1=1
                {schema_filter.replace('table_schema', 'trigger_schema')}
                ORDER BY trigger_schema, trigger_name
            """)

            triggers = []
            for row in cursor.fetchall():
                triggers.append({
                    "schema": row["schema_name"],
                    "name": row["trigger_name"],
                    "event": row["event_manipulation"],
                    "table": row["event_object_table"],
                    "timing": row["action_timing"],
                })

            return {
                "database_name": connection.database,
                "server_name": connection.host,
                "server_version": server_version,
                "tables": tables,
                "views": views,
                "procedures": procedures,
                "functions": functions,
                "triggers": triggers,
                "summary": {
                    "table_count": len(tables),
                    "view_count": len(views),
                    "procedure_count": len(procedures),
                    "function_count": len(functions),
                    "trigger_count": len(triggers),
                },
            }

        finally:
            conn.close()

    async def _extract_sqlserver_schema(
        self,
        connection: Connection,
        password: str,
        include_definitions: bool,
        include_row_counts: bool,
        schemas: Optional[List[str]],
    ) -> dict:
        """Extract schema from SQL Server database."""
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

            # Get server version
            cursor.execute("SELECT @@VERSION")
            version_row = cursor.fetchone()
            server_version = version_row[0].split("\n")[0] if version_row else None

            # Build schema filter
            schema_filter = ""
            if schemas:
                schema_list = ", ".join(f"'{s}'" for s in schemas)
                schema_filter = f"AND s.name IN ({schema_list})"

            # Get tables
            cursor.execute(f"""
                SELECT
                    s.name AS schema_name,
                    t.name AS table_name
                FROM sys.tables t
                JOIN sys.schemas s ON t.schema_id = s.schema_id
                WHERE t.is_ms_shipped = 0
                {schema_filter}
                ORDER BY s.name, t.name
            """)

            tables = []
            for row in cursor.fetchall():
                table_info = {
                    "schema": row.schema_name,
                    "name": row.table_name,
                    "type": "table",
                    "columns": [],
                    "primary_key": [],
                    "foreign_keys": [],
                    "indexes": [],
                }

                # Get columns
                cursor.execute("""
                    SELECT
                        c.name AS column_name,
                        TYPE_NAME(c.user_type_id) AS data_type,
                        c.is_nullable,
                        dc.definition AS column_default,
                        c.max_length,
                        c.precision,
                        c.scale
                    FROM sys.columns c
                    JOIN sys.tables t ON c.object_id = t.object_id
                    JOIN sys.schemas s ON t.schema_id = s.schema_id
                    LEFT JOIN sys.default_constraints dc ON c.default_object_id = dc.object_id
                    WHERE s.name = ? AND t.name = ?
                    ORDER BY c.column_id
                """, (row.schema_name, row.table_name))

                for col in cursor.fetchall():
                    table_info["columns"].append({
                        "name": col.column_name,
                        "data_type": col.data_type,
                        "nullable": col.is_nullable,
                        "default": col.column_default,
                        "max_length": col.max_length,
                        "precision": col.precision,
                        "scale": col.scale,
                    })

                # Get primary key
                cursor.execute("""
                    SELECT c.name
                    FROM sys.indexes i
                    JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
                    JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
                    JOIN sys.tables t ON i.object_id = t.object_id
                    JOIN sys.schemas s ON t.schema_id = s.schema_id
                    WHERE i.is_primary_key = 1
                    AND s.name = ? AND t.name = ?
                    ORDER BY ic.key_ordinal
                """, (row.schema_name, row.table_name))
                table_info["primary_key"] = [r.name for r in cursor.fetchall()]

                # Get row count if requested
                if include_row_counts:
                    try:
                        cursor.execute(f"""
                            SELECT SUM(p.rows) AS row_count
                            FROM sys.tables t
                            JOIN sys.schemas s ON t.schema_id = s.schema_id
                            JOIN sys.partitions p ON t.object_id = p.object_id
                            WHERE p.index_id IN (0, 1)
                            AND s.name = ? AND t.name = ?
                        """, (row.schema_name, row.table_name))
                        count_row = cursor.fetchone()
                        table_info["row_count"] = count_row.row_count if count_row else None
                    except Exception:
                        table_info["row_count"] = None

                tables.append(table_info)

            # Get views
            cursor.execute(f"""
                SELECT
                    s.name AS schema_name,
                    v.name AS view_name,
                    m.definition
                FROM sys.views v
                JOIN sys.schemas s ON v.schema_id = s.schema_id
                LEFT JOIN sys.sql_modules m ON v.object_id = m.object_id
                WHERE v.is_ms_shipped = 0
                {schema_filter}
                ORDER BY s.name, v.name
            """)

            views = []
            for row in cursor.fetchall():
                view_info = {
                    "schema": row.schema_name,
                    "name": row.view_name,
                    "type": "view",
                }
                if include_definitions:
                    view_info["definition"] = row.definition
                views.append(view_info)

            # Get procedures
            cursor.execute(f"""
                SELECT
                    s.name AS schema_name,
                    p.name AS procedure_name,
                    m.definition
                FROM sys.procedures p
                JOIN sys.schemas s ON p.schema_id = s.schema_id
                LEFT JOIN sys.sql_modules m ON p.object_id = m.object_id
                WHERE p.is_ms_shipped = 0
                {schema_filter}
                ORDER BY s.name, p.name
            """)

            procedures = []
            for row in cursor.fetchall():
                proc_info = {
                    "schema": row.schema_name,
                    "name": row.procedure_name,
                }
                if include_definitions:
                    proc_info["definition"] = row.definition
                procedures.append(proc_info)

            # Get functions
            cursor.execute(f"""
                SELECT
                    s.name AS schema_name,
                    o.name AS function_name,
                    o.type_desc,
                    m.definition
                FROM sys.objects o
                JOIN sys.schemas s ON o.schema_id = s.schema_id
                LEFT JOIN sys.sql_modules m ON o.object_id = m.object_id
                WHERE o.type IN ('FN', 'IF', 'TF')
                AND o.is_ms_shipped = 0
                {schema_filter}
                ORDER BY s.name, o.name
            """)

            functions = []
            for row in cursor.fetchall():
                func_info = {
                    "schema": row.schema_name,
                    "name": row.function_name,
                    "type": row.type_desc,
                }
                if include_definitions:
                    func_info["definition"] = row.definition
                functions.append(func_info)

            # Get triggers
            cursor.execute(f"""
                SELECT
                    s.name AS schema_name,
                    tr.name AS trigger_name,
                    OBJECT_NAME(tr.parent_id) AS table_name,
                    tr.is_disabled
                FROM sys.triggers tr
                JOIN sys.tables t ON tr.parent_id = t.object_id
                JOIN sys.schemas s ON t.schema_id = s.schema_id
                WHERE tr.is_ms_shipped = 0
                {schema_filter}
                ORDER BY s.name, tr.name
            """)

            triggers = []
            for row in cursor.fetchall():
                triggers.append({
                    "schema": row.schema_name,
                    "name": row.trigger_name,
                    "table": row.table_name,
                    "disabled": row.is_disabled,
                })

            return {
                "database_name": connection.database,
                "server_name": connection.host,
                "server_version": server_version,
                "tables": tables,
                "views": views,
                "procedures": procedures,
                "functions": functions,
                "triggers": triggers,
                "summary": {
                    "table_count": len(tables),
                    "view_count": len(views),
                    "procedure_count": len(procedures),
                    "function_count": len(functions),
                    "trigger_count": len(triggers),
                },
            }

        finally:
            conn.close()

    async def analyze_schema(
        self,
        connection: Connection,
        user_id: str,
        tenant_id: str,
        db: AsyncSession,
    ) -> dict:
        """Analyze a database schema for documentation and optimization.

        Returns a simplified analysis without the external schema_engine library.
        """
        # First extract the schema
        schema = await self.extract_schema(connection, user_id, tenant_id, db)

        # Perform basic analysis
        pii_patterns = ["email", "phone", "ssn", "social_security", "credit_card",
                       "password", "address", "dob", "birth", "name", "salary"]

        pii_columns = []
        table_purposes = {}
        column_purposes = {}
        index_suggestions = []
        quality_issues = {}

        for table in schema.get("tables", []):
            table_name = f"{table['schema']}.{table['name']}"

            # Check for PII columns
            for col in table.get("columns", []):
                col_lower = col["name"].lower()
                for pattern in pii_patterns:
                    if pattern in col_lower:
                        pii_columns.append({
                            "table": table_name,
                            "column": col["name"],
                            "pattern": pattern,
                            "data_type": col["data_type"],
                        })
                        break

            # Check for missing primary key
            if not table.get("primary_key"):
                if table_name not in quality_issues:
                    quality_issues[table_name] = []
                quality_issues[table_name].append("Missing primary key")

            # Suggest indexes for foreign keys without indexes
            for fk in table.get("foreign_keys", []):
                index_suggestions.append({
                    "table": table_name,
                    "column": fk["column"],
                    "reason": f"Foreign key to {fk['references_table']}",
                })

        return {
            "table_purposes": table_purposes,
            "column_purposes": column_purposes,
            "entity_types": {},
            "quality_issues": quality_issues,
            "pii_columns": pii_columns,
            "index_suggestions": index_suggestions,
            "normalization_issues": [],
            "procedure_complexity": {},
        }

    async def create_snapshot(
        self,
        connection: Connection,
        user_id: str,
        tenant_id: str,
        db: AsyncSession,
        label: Optional[str] = None,
        is_baseline: bool = False,
    ) -> dict:
        """Create a schema snapshot for versioning."""
        schema = await self.extract_schema(connection, user_id, tenant_id, db)

        # Create content hash
        import json
        content = json.dumps(schema, sort_keys=True)
        content_hash = hashlib.sha256(content.encode()).hexdigest()

        snapshot_id = str(uuid4())

        return {
            "id": snapshot_id,
            "connection_id": str(connection.id),
            "tenant_id": tenant_id,
            "created_at": datetime.utcnow().isoformat(),
            "created_by": user_id,
            "label": label,
            "is_baseline": is_baseline,
            "content_hash": content_hash,
            "schema": schema,
        }

    async def compare_schemas(
        self,
        source_snapshot: dict,
        target_snapshot: dict,
    ) -> dict:
        """Compare two schema snapshots."""
        source_schema = source_snapshot.get("schema", {})
        target_schema = target_snapshot.get("schema", {})

        differences = []

        # Get table names
        source_tables = {f"{t['schema']}.{t['name']}" for t in source_schema.get("tables", [])}
        target_tables = {f"{t['schema']}.{t['name']}" for t in target_schema.get("tables", [])}

        # Tables added
        for table in target_tables - source_tables:
            differences.append({
                "type": "table_added",
                "object": table,
            })

        # Tables removed
        for table in source_tables - target_tables:
            differences.append({
                "type": "table_removed",
                "object": table,
            })

        # Views
        source_views = {f"{v['schema']}.{v['name']}" for v in source_schema.get("views", [])}
        target_views = {f"{v['schema']}.{v['name']}" for v in target_schema.get("views", [])}

        for view in target_views - source_views:
            differences.append({"type": "view_added", "object": view})
        for view in source_views - target_views:
            differences.append({"type": "view_removed", "object": view})

        return {
            "source_snapshot_id": source_snapshot.get("id", "source"),
            "target_snapshot_id": target_snapshot.get("id", "target"),
            "differences": differences,
            "summary": {
                "tables_added": len([d for d in differences if d["type"] == "table_added"]),
                "tables_removed": len([d for d in differences if d["type"] == "table_removed"]),
                "views_added": len([d for d in differences if d["type"] == "view_added"]),
                "views_removed": len([d for d in differences if d["type"] == "view_removed"]),
                "total_changes": len(differences),
            },
        }

    async def test_connection(
        self,
        connection: Connection,
        user_id: str,
        tenant_id: str,
    ) -> dict:
        """Test a database connection."""
        try:
            password = await self._get_decrypted_password(connection, user_id, tenant_id)
        except Exception as e:
            return {
                "success": False,
                "message": f"Could not decrypt credentials: {str(e)}",
            }

        start_time = time.time()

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
                cursor = conn.cursor()
                cursor.execute("SELECT version()")
                version = cursor.fetchone()[0]
                conn.close()

                latency_ms = (time.time() - start_time) * 1000

                return {
                    "success": True,
                    "message": "Connection successful",
                    "server_version": version.split(",")[0] if version else None,
                    "latency_ms": round(latency_ms, 2),
                }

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

                with pyodbc.connect(conn_str, timeout=10) as conn:
                    cursor = conn.cursor()
                    cursor.execute("SELECT @@VERSION")
                    version = cursor.fetchone()[0]

                latency_ms = (time.time() - start_time) * 1000

                return {
                    "success": True,
                    "message": "Connection successful",
                    "server_version": version.split("\n")[0] if version else None,
                    "latency_ms": round(latency_ms, 2),
                }

            else:
                return {
                    "success": False,
                    "message": f"Unsupported database type: {connection.db_type}",
                }

        except Exception as e:
            return {
                "success": False,
                "message": f"Connection failed: {str(e)}",
            }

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

        # If we have an encrypted password stored
        if connection.encrypted_password and connection.encrypted_dek:
            password = await self._encryption.decrypt_for_tenant(
                tenant_id,
                connection.encrypted_password,
                connection.encrypted_dek,
            )

            logger.info(
                "credential_decrypted",
                connection_id=str(connection.id),
                user_id=user_id,
            )

            return password

        raise ValueError("No password available for connection")
