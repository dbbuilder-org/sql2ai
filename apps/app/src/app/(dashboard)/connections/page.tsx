'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Database,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { useConnections, useTestConnection, useDeleteConnection } from '@/hooks/useConnections';
import type { Connection, DatabaseType } from '@/lib/api';

function getStatusIcon(isActive: boolean, lastError?: string) {
  if (lastError) {
    return <XCircle className="h-4 w-4 text-red-500" />;
  }
  if (isActive) {
    return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  }
  return <Clock className="h-4 w-4 text-yellow-500" />;
}

function getTypeIcon(db_type: DatabaseType) {
  const color = db_type === 'sqlserver' ? 'text-sqlserver' : 'text-postgresql';
  return (
    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${db_type === 'sqlserver' ? 'bg-sqlserver/10' : 'bg-postgresql/10'}`}>
      <Database className={`h-5 w-5 ${color}`} />
    </div>
  );
}

function getTypeName(db_type: DatabaseType) {
  switch (db_type) {
    case 'sqlserver':
      return 'SQL Server';
    case 'postgresql':
      return 'PostgreSQL';
    case 'mysql':
      return 'MySQL';
    default:
      return db_type;
  }
}

function formatDate(dateString?: string) {
  if (!dateString) return 'Never';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minutes ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hours ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString();
}

export default function ConnectionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { data: connectionsList, isLoading, error, refetch } = useConnections();
  const testConnection = useTestConnection();
  const deleteConnection = useDeleteConnection();

  const connections = connectionsList || [];
  const filteredConnections = connections.filter(
    (conn) =>
      conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conn.host.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTest = (id: string) => {
    testConnection.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <XCircle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium mb-2">Failed to load connections</h3>
          <p className="text-muted-foreground text-center mb-4">
            {error instanceof Error ? error.message : 'An error occurred'}
          </p>
          <Button onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Connections</h1>
          <p className="text-muted-foreground">Manage your database connections</p>
        </div>
        <Link href="/connections/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Connection
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search connections..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Connections Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredConnections.map((connection) => (
          <Card key={connection.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div className="flex items-center gap-3">
                {getTypeIcon(connection.db_type)}
                <div>
                  <CardTitle className="text-base">{connection.name}</CardTitle>
                  <CardDescription className="text-xs">
                    {getTypeName(connection.db_type)}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {getStatusIcon(connection.is_active, connection.last_error)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-sm">
                  <span className="text-muted-foreground">Host: </span>
                  <span className="font-mono">{connection.host}</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Database: </span>
                  <span className="font-mono">{connection.database}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Last used: {formatDate(connection.last_connected_at)}</span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t">
                  <Link href={`/query?connection=${connection.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      Query
                    </Button>
                  </Link>
                  <Link href={`/schema?connection=${connection.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      Schema
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleTest(connection.id)}
                    disabled={testConnection.isPending}
                  >
                    <RefreshCw className={`h-4 w-4 ${testConnection.isPending ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Empty State */}
        {filteredConnections.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Database className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No connections found</h3>
              <p className="text-muted-foreground text-center mb-4">
                {searchQuery
                  ? 'No connections match your search query.'
                  : 'Get started by adding your first database connection.'}
              </p>
              {!searchQuery && (
                <Link href="/connections/new">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Connection
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
