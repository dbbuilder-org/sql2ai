'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Database,
  Table2,
  Eye,
  FileCode,
  Search,
  ChevronRight,
  ChevronDown,
  Key,
  Link2,
  RefreshCw,
  Copy,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useConnections } from '@/hooks/useConnections';
import { useSchema, useExtractSchema } from '@/hooks/useSchema';
import type { Connection, SchemaTable, SchemaColumn } from '@/lib/api';

type ObjectType = 'table' | 'view' | 'procedure';

interface SchemaObject {
  name: string;
  schema: string;
  type: ObjectType;
  rowCount?: number;
  columns?: SchemaColumn[];
}

export default function SchemaPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const connectionIdParam = searchParams.get('connection');

  const { data: connectionsList, isLoading: isLoadingConnections } = useConnections();
  const connections = connectionsList || [];

  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTables, setExpandedTables] = useState<string[]>([]);
  const [selectedObject, setSelectedObject] = useState<SchemaObject | null>(null);
  const [showConnectionDropdown, setShowConnectionDropdown] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: schemaData, isLoading: isLoadingSchema, error: schemaError, refetch } = useSchema(selectedConnection?.id);
  const extractSchema = useExtractSchema();

  // Set initial connection from URL param or first available
  useEffect(() => {
    if (connections.length > 0 && !selectedConnection) {
      if (connectionIdParam) {
        const conn = connections.find(c => c.id === connectionIdParam);
        if (conn) {
          setSelectedConnection(conn);
          return;
        }
      }
      setSelectedConnection(connections[0]);
    }
  }, [connections, connectionIdParam, selectedConnection]);

  // Auto-expand first table when schema loads
  useEffect(() => {
    if (schemaData?.tables?.length && expandedTables.length === 0) {
      setExpandedTables([schemaData.tables[0].name]);
      setSelectedObject({
        name: schemaData.tables[0].name,
        schema: schemaData.tables[0].schema,
        type: 'table',
        rowCount: schemaData.tables[0].row_count,
        columns: schemaData.tables[0].columns,
      });
    }
  }, [schemaData, expandedTables.length]);

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) =>
      prev.includes(tableName)
        ? prev.filter((t) => t !== tableName)
        : [...prev, tableName]
    );
  };

  const handleRefresh = () => {
    if (selectedConnection) {
      extractSchema.mutate(selectedConnection.id, {
        onSuccess: () => {
          refetch();
        },
      });
    }
  };

  const handleCopyDDL = () => {
    if (!selectedObject || selectedObject.type !== 'table' || !selectedObject.columns) return;

    const ddl = `CREATE TABLE ${selectedObject.schema}.${selectedObject.name} (
${selectedObject.columns.map(col => {
  let line = `    ${col.name} ${col.data_type}`;
  if (!col.is_nullable) line += ' NOT NULL';
  if (col.default_value) line += ` DEFAULT ${col.default_value}`;
  return line;
}).join(',\n')}
);`;

    navigator.clipboard.writeText(ddl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tables = schemaData?.tables || [];
  const filteredTables = tables.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoadingConnections) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (connections.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Database className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Connections</h3>
          <p className="text-muted-foreground text-center mb-4">
            Create a database connection first to explore schemas.
          </p>
          <Link href="/connections/new">
            <Button>Add Connection</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Schema Explorer</h1>

          {/* Connection selector */}
          <div className="relative">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => setShowConnectionDropdown(!showConnectionDropdown)}
            >
              <Database className="h-4 w-4" />
              {selectedConnection?.name || 'Select Connection'}
              <ChevronDown className="h-4 w-4" />
            </Button>

            {showConnectionDropdown && (
              <div className="absolute top-full left-0 mt-1 w-56 rounded-md border bg-popover shadow-lg z-10">
                {connections.map((conn) => (
                  <button
                    key={conn.id}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent flex items-center gap-2"
                    onClick={() => {
                      setSelectedConnection(conn);
                      setShowConnectionDropdown(false);
                      setExpandedTables([]);
                      setSelectedObject(null);
                    }}
                  >
                    <Database className={`h-4 w-4 ${conn.db_type === 'sqlserver' ? 'text-sqlserver' : 'text-postgresql'}`} />
                    <div className="flex-1 truncate">
                      <div className="font-medium">{conn.name}</div>
                      <div className="text-xs text-muted-foreground">{conn.host}</div>
                    </div>
                    {conn.id === selectedConnection?.id && (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={extractSchema.isPending || !selectedConnection}
        >
          {extractSchema.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Refresh Schema
        </Button>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Schema Tree */}
        <Card className="w-80 flex flex-col min-h-0">
          <CardHeader className="pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search objects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-8 text-sm"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            {isLoadingSchema ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : schemaError ? (
              <div className="text-center py-8">
                <XCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Failed to load schema</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            ) : filteredTables.length === 0 ? (
              <div className="text-center py-8">
                <Database className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? 'No tables match your search' : 'No tables found'}
                </p>
                {!searchQuery && (
                  <Button variant="outline" size="sm" className="mt-2" onClick={handleRefresh}>
                    Extract Schema
                  </Button>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                  <Table2 className="h-4 w-4" />
                  Tables ({filteredTables.length})
                </div>
                <div className="space-y-1">
                  {filteredTables.map((table) => (
                    <div key={`${table.schema}.${table.name}`}>
                      <button
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent ${
                          selectedObject?.name === table.name ? 'bg-accent' : ''
                        }`}
                        onClick={() => {
                          toggleTable(table.name);
                          setSelectedObject({
                            name: table.name,
                            schema: table.schema,
                            type: 'table',
                            rowCount: table.row_count,
                            columns: table.columns,
                          });
                        }}
                      >
                        {expandedTables.includes(table.name) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <Table2 className="h-4 w-4 text-muted-foreground" />
                        <span className="truncate">{table.name}</span>
                        {table.row_count !== undefined && (
                          <span className="ml-auto text-xs text-muted-foreground">
                            {table.row_count.toLocaleString()}
                          </span>
                        )}
                      </button>
                      {expandedTables.includes(table.name) && table.columns && (
                        <div className="ml-6 pl-4 border-l space-y-0.5 mt-1">
                          {table.columns.map((col) => (
                            <div
                              key={col.name}
                              className="flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground"
                            >
                              {col.is_primary_key && <Key className="h-3 w-3 text-yellow-500" />}
                              {col.is_foreign_key && !col.is_primary_key && <Link2 className="h-3 w-3 text-blue-500" />}
                              {!col.is_primary_key && !col.is_foreign_key && <span className="w-3" />}
                              <span className="truncate">{col.name}</span>
                              <span className="ml-auto font-mono text-[10px]">{col.data_type}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Object Details */}
        <Card className="flex-1 min-h-0 flex flex-col">
          {selectedObject ? (
            <>
              <CardHeader className="pb-2 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Table2 className="h-5 w-5" />
                    <div>
                      <CardTitle>{selectedObject.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {selectedObject.schema}.{selectedObject.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyDDL}>
                      {copied ? (
                        <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      {copied ? 'Copied!' : 'Copy DDL'}
                    </Button>
                    <Link href={`/query?connection=${selectedConnection?.id}`}>
                      <Button size="sm">Query</Button>
                    </Link>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4">
                {selectedObject.type === 'table' && selectedObject.columns && (
                  <div className="space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-4 gap-4">
                      <div className="p-3 rounded-lg border">
                        <div className="text-2xl font-bold">
                          {selectedObject.rowCount !== undefined ? selectedObject.rowCount.toLocaleString() : '-'}
                        </div>
                        <div className="text-sm text-muted-foreground">Rows</div>
                      </div>
                      <div className="p-3 rounded-lg border">
                        <div className="text-2xl font-bold">
                          {selectedObject.columns.length}
                        </div>
                        <div className="text-sm text-muted-foreground">Columns</div>
                      </div>
                      <div className="p-3 rounded-lg border">
                        <div className="text-2xl font-bold">
                          {selectedObject.columns.filter((c) => c.is_primary_key).length}
                        </div>
                        <div className="text-sm text-muted-foreground">Primary Keys</div>
                      </div>
                      <div className="p-3 rounded-lg border">
                        <div className="text-2xl font-bold">
                          {selectedObject.columns.filter((c) => c.is_foreign_key).length}
                        </div>
                        <div className="text-sm text-muted-foreground">Foreign Keys</div>
                      </div>
                    </div>

                    {/* Columns Table */}
                    <div>
                      <h3 className="text-sm font-medium mb-3">Columns</h3>
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="px-4 py-2 text-left font-medium">Name</th>
                            <th className="px-4 py-2 text-left font-medium">Type</th>
                            <th className="px-4 py-2 text-left font-medium">Nullable</th>
                            <th className="px-4 py-2 text-left font-medium">Default</th>
                            <th className="px-4 py-2 text-left font-medium">Key</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedObject.columns.map((col) => (
                            <tr key={col.name} className="border-t">
                              <td className="px-4 py-2 font-mono">{col.name}</td>
                              <td className="px-4 py-2 font-mono text-muted-foreground">
                                {col.data_type}
                              </td>
                              <td className="px-4 py-2">
                                {col.is_nullable ? 'Yes' : 'No'}
                              </td>
                              <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
                                {col.default_value || '-'}
                              </td>
                              <td className="px-4 py-2">
                                {col.is_primary_key && (
                                  <span className="inline-flex items-center gap-1 text-yellow-600">
                                    <Key className="h-3 w-3" /> PK
                                  </span>
                                )}
                                {col.is_foreign_key && !col.is_primary_key && (
                                  <span className="inline-flex items-center gap-1 text-blue-600">
                                    <Link2 className="h-3 w-3" /> FK
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </CardContent>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a table to view details</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
