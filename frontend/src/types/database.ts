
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
