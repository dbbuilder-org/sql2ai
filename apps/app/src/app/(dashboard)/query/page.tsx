'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Play,
  Sparkles,
  Download,
  Copy,
  Clock,
  Database,
  ChevronDown,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { useConnections } from '@/hooks/useConnections';
import { useExecuteQuery, useGenerateQuery, useQueryHistory } from '@/hooks/useQueries';
import type { Connection } from '@/lib/api';

interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  duration: number;
  error?: string;
}

export default function QueryPage() {
  const searchParams = useSearchParams();
  const connectionIdParam = searchParams.get('connection');

  const { data: connectionsList, isLoading: isLoadingConnections } = useConnections();
  const connections = connectionsList || [];

  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);
  const [query, setQuery] = useState('SELECT 1 AS test;');
  const [aiPrompt, setAiPrompt] = useState('');
  const [results, setResults] = useState<QueryResult | null>(null);
  const [showConnectionDropdown, setShowConnectionDropdown] = useState(false);
  const [copied, setCopied] = useState(false);

  const executeQuery = useExecuteQuery();
  const generateQuery = useGenerateQuery();
  const { data: historyData, isLoading: isLoadingHistory } = useQueryHistory(selectedConnection?.id);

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

  const handleExecute = async () => {
    if (!selectedConnection || !query.trim()) return;

    executeQuery.mutate(
      { connectionId: selectedConnection.id, sql: query },
      {
        onSuccess: (data) => {
          setResults({
            columns: data.columns || [],
            rows: data.rows?.map((row: unknown[]) => {
              const obj: Record<string, unknown> = {};
              (data.columns || []).forEach((col: string, idx: number) => {
                obj[col] = row[idx];
              });
              return obj;
            }) || [],
            rowCount: data.row_count || 0,
            duration: data.duration_ms || 0,
            error: data.error || undefined,
          });
        },
        onError: (error) => {
          setResults({
            columns: [],
            rows: [],
            rowCount: 0,
            duration: 0,
            error: error instanceof Error ? error.message : 'Query execution failed',
          });
        },
      }
    );
  };

  const handleGenerate = async () => {
    if (!aiPrompt.trim()) return;

    generateQuery.mutate(
      {
        prompt: aiPrompt,
        connectionId: selectedConnection?.id,
        dialect: selectedConnection?.db_type,
      },
      {
        onSuccess: (data) => {
          setQuery(data.sql);
          setAiPrompt('');
        },
        onError: (error) => {
          console.error('Generation failed:', error);
        },
      }
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(query);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    if (!results || results.rows.length === 0) return;

    const headers = results.columns.join(',');
    const rows = results.rows.map(row =>
      results.columns.map(col => {
        const val = row[col];
        if (val === null || val === undefined) return '';
        const str = String(val);
        return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
      }).join(',')
    );
    const csv = [headers, ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const queryHistory = historyData?.executions || [];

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
            Create a database connection first to run queries.
          </p>
          <Button onClick={() => window.location.href = '/connections/new'}>
            Add Connection
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Query Editor</h1>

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
                      setResults(null);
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

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />
            ) : (
              <Copy className="h-4 w-4 mr-2" />
            )}
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={!results || results.rows.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button
            onClick={handleExecute}
            disabled={executeQuery.isPending || !query.trim() || !selectedConnection}
          >
            {executeQuery.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            {executeQuery.isPending ? 'Running...' : 'Run Query'}
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-3 gap-4 min-h-0">
        {/* Query Editor */}
        <div className="col-span-2 flex flex-col gap-4 min-h-0">
          {/* AI Prompt */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <input
                  type="text"
                  placeholder="Describe what you want to query... (e.g., 'Show me top 10 customers by total orders')"
                  className="flex-1 bg-transparent border-none outline-none text-sm"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleGenerate}
                  disabled={generateQuery.isPending || !aiPrompt.trim()}
                >
                  {generateQuery.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Generate'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* SQL Editor */}
          <Card className="flex-1 min-h-0">
            <CardContent className="p-0 h-full">
              <textarea
                className="w-full h-full p-4 font-mono text-sm bg-transparent resize-none outline-none"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter your SQL query here..."
                spellCheck={false}
              />
            </CardContent>
          </Card>
        </div>

        {/* History & Saved Queries */}
        <Card className="min-h-0 flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Query History</CardTitle>
          </CardHeader>
          <CardContent className="overflow-y-auto flex-1">
            {isLoadingHistory ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            ) : queryHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                No query history yet
              </p>
            ) : (
              <div className="space-y-2">
                {queryHistory.map((execution) => (
                  <button
                    key={execution.id}
                    className="w-full text-left p-2 rounded text-xs hover:bg-accent group"
                    onClick={() => setQuery(execution.sql)}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      {execution.status === 'completed' ? (
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                      ) : execution.status === 'failed' ? (
                        <XCircle className="h-3 w-3 text-red-500" />
                      ) : (
                        <Clock className="h-3 w-3 text-yellow-500" />
                      )}
                      <span className="text-muted-foreground">
                        {execution.duration_ms ? `${execution.duration_ms}ms` : '-'}
                      </span>
                      {execution.row_count !== undefined && (
                        <span className="text-muted-foreground ml-auto">
                          {execution.row_count} rows
                        </span>
                      )}
                    </div>
                    <div className="font-mono truncate group-hover:text-primary">
                      {execution.sql}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {results && (
        <Card className="max-h-[300px] overflow-hidden">
          <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle className="text-sm flex items-center gap-2">
                {results.error ? (
                  <>
                    <XCircle className="h-4 w-4 text-red-500" />
                    Error
                  </>
                ) : (
                  'Results'
                )}
              </CardTitle>
              {!results.error && (
                <>
                  <span className="text-xs text-muted-foreground">
                    {results.rowCount} rows
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {results.duration}ms
                  </span>
                </>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-auto">
            {results.error ? (
              <div className="p-4 text-red-500 text-sm flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <pre className="whitespace-pre-wrap font-mono">{results.error}</pre>
              </div>
            ) : results.rows.length === 0 ? (
              <div className="p-4 text-muted-foreground text-sm text-center">
                Query executed successfully. No rows returned.
              </div>
            ) : (
              <table className="w-full query-results-table">
                <thead className="bg-muted/50 sticky top-0">
                  <tr>
                    {results.columns.map((col) => (
                      <th key={col} className="px-4 py-2 text-left text-xs font-medium">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.rows.map((row, i) => (
                    <tr key={i} className="border-t hover:bg-muted/30">
                      {results.columns.map((col) => (
                        <td key={col} className="px-4 py-2 text-xs font-mono">
                          {row[col] === null ? (
                            <span className="text-muted-foreground italic">NULL</span>
                          ) : (
                            String(row[col])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
