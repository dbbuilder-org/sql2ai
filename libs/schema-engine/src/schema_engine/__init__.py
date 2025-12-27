"""SQL2.AI Schema Engine - Database metadata extraction and analysis."""

from .models import (
    DatabaseSchema,
    TableInfo,
    ColumnInfo,
    IndexInfo,
    ForeignKeyInfo,
    ViewInfo,
    ProcedureInfo,
    FunctionInfo,
    TriggerInfo,
    SchemaSnapshot,
    SchemaDiff,
    DataType,
    IndexType,
    ConstraintType,
    TriggerTiming,
    TriggerEvent,
    ParameterInfo,
    DiffItem,
)
from .extractors import (
    SchemaExtractor,
    SQLServerExtractor,
    PostgreSQLExtractor,
)
from .analyzer import SchemaAnalyzer, AnalysisResult
from .differ import SchemaDiffer, generate_migration_script

__all__ = [
    # Models
    "DatabaseSchema",
    "TableInfo",
    "ColumnInfo",
    "IndexInfo",
    "ForeignKeyInfo",
    "ViewInfo",
    "ProcedureInfo",
    "FunctionInfo",
    "TriggerInfo",
    "SchemaSnapshot",
    "SchemaDiff",
    "DataType",
    "IndexType",
    "ConstraintType",
    "TriggerTiming",
    "TriggerEvent",
    "ParameterInfo",
    "DiffItem",
    "AnalysisResult",
    # Extractors
    "SchemaExtractor",
    "SQLServerExtractor",
    "PostgreSQLExtractor",
    # Analysis
    "SchemaAnalyzer",
    "SchemaDiffer",
    "generate_migration_script",
]

__version__ = "0.1.0"
