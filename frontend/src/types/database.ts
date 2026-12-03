
export interface DatabaseColumn {
  name: string;
  type: string;
}

export interface DatabaseRelationship {
  table: string;
  column: string;
  references_table: string;
  references_column: string;
}

export interface DatabaseSchema {
  tables: Record<string, DatabaseColumn[]>;
  relationships: DatabaseRelationship[];
}

export interface DatabaseInfo {
  id: string;
  name: string;
  database_type: "postgresql";
  allowed_schemas: string[];
}

export interface DatabaseConnectionRequest {
  name: string;
  connection_url: string;
}