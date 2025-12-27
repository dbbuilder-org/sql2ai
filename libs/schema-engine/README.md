# Schema Engine

Database schema extraction, analysis, and comparison engine for SQL2.AI.

## Features

- **Schema Extraction**: Extract complete schema metadata from PostgreSQL and SQL Server databases
- **Schema Analysis**: Detect PII columns, naming issues, missing indexes, and infer table/column purposes
- **Schema Comparison**: Compare schema snapshots, detect breaking changes, generate migration scripts

## Installation

```bash
pip install schema-engine

# With SQL Server support
pip install schema-engine[sqlserver]
```

## Usage

### Extract Schema

```python
from schema_engine import PostgreSQLExtractor, SQLServerExtractor

# PostgreSQL
extractor = PostgreSQLExtractor("postgresql://user:pass@host/db")
schema = await extractor.extract()

# SQL Server
extractor = SQLServerExtractor("DRIVER={...};SERVER=...;...")
schema = await extractor.extract()
```

### Analyze Schema

```python
from schema_engine import SchemaAnalyzer

analyzer = SchemaAnalyzer()
result = analyzer.analyze(schema)

# PII columns detected
print(result.pii_columns)

# Missing indexes
print(result.index_suggestions)
```

### Compare Schemas

```python
from schema_engine import SchemaDiffer

differ = SchemaDiffer()
diff = differ.compare(old_schema, new_schema)

# Breaking changes
print(diff.has_breaking_changes)

# All differences
for change in diff.differences:
    print(f"{change.change_type}: {change.object_name}")
```

## Data Models

- `DatabaseSchema` - Complete database schema representation
- `TableInfo` - Table with columns, indexes, foreign keys
- `ColumnInfo` - Column with type, nullability, constraints
- `ViewInfo` - View with definition and columns
- `ProcedureInfo` - Stored procedure with parameters
- `FunctionInfo` - Function with return type
- `TriggerInfo` - Trigger with events and timing

## License

MIT
