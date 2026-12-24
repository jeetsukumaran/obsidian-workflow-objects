import { TFile } from "obsidian";

/**
 * Plugin settings interface
 */
export interface TypedNoteWorkflowsSettings {
    /** Auto prefers FileClass, then Metadata Menu, then standalone schemas. */
    schemaSource: "auto" | "fileclass" | "metadata-menu" | "standalone";
    /** Path to note type definitions (null = read from the selected integration). */
    noteTypesPath: string | null;
    /** Standalone schema folder when no explicit path is set. */
    noteTypesPathFallback: string;
    /** Frontmatter field names */
    fields: FieldNames;
    /** Wrap around when navigating */
    wrapAround: boolean;
    /** Maximum title length for filenames */
    maxTitleLength: number;
    /** Path mappings: [pattern, template][]
     * Templates use LiquidJS syntax. Regex capture groups are available as $1, $2, …
     * Examples: "content/$1", "{% if section %}{{ section }}/{% endif %}$1" */
    pathMappings: [string, string][];
    /** Filename mappings: [pattern, template][]
     * Templates use LiquidJS syntax. `{{ date }}` expands to the YYYYMMDDTHHmm prefix.
     * Examples: "{{ date }}--{{ title }}", "@{{ title }}" */
    filenameMappings: [string, string][];
    /** Frontmatter properties to look up for date prefix (tried in order, falls back to file ctime) */
    titlePrefixDateProperties: string[];
    /** Default date format */
    dateFormat: string;
    /** Default field sort mode for frontmatter */
    defaultFieldSort: "schema" | "alphabetical";
    /** Sort direction for typed note lists (files matching a note type) */
    typedNoteSortDirection: "asc" | "desc";
    /** Default directory template for new typed note catalogs.
     *  Use {{ note-type }} in LiquidJS syntax as a placeholder for the note type name. */
    catalogDir: string;
    /** Default filename template for new typed note catalogs.
     *  Use {{ note-type }} in LiquidJS syntax as a placeholder for the note type name. */
    catalogFilename: string;
    /** Whether to register sentence-case displayNames for all schema fields by default */
    catalogRemapDisplayNames: boolean;
    /** Configuration for the auto-appended file.ctime column */
    catalogCtimeField: CatalogTimestampField;
    /** Configuration for the auto-appended file.mtime column */
    catalogMtimeField: CatalogTimestampField;
    /** Last submitted options for assigning a note to a different note type. */
    noteTypeAssignment: NoteTypeAssignmentOptions;
}

/** Options remembered by the note type assignment dialog. */
export interface NoteTypeAssignmentOptions {
    targetNoteType: string;
    updateFileLocation: boolean;
    autoRename: boolean;
    autoReshelve: boolean;
    addMissingFields: boolean;
    removeFields: "empty" | "all" | "never";
    sortMode: "schema" | "alphabetical" | "none";
    newFieldsPosition: "prepend" | "append";
}

/**
 * Configuration for an auto-appended file timestamp column in a catalog.
 */
export interface CatalogTimestampField {
    /** Whether the column is included in generated catalogs */
    enabled: boolean;
    /** Display name shown as the column header */
    displayName: string;
}

/**
 * Field name configuration
 */
export interface FieldNames {
    noteType: string;
    title: string;
}

/**
 * Cleanup options for frontmatter cleaning
 */
export interface CleanupOptions {
    /** Keep fields defined in schema even if empty */
    preserveDefinedFields: boolean;
    /** Delete fields not in schema (even if they have values) */
    removeUndefinedFields: boolean;
    /** False for sorting alone; otherwise remove empty unknown fields when the schema is complete. */
    removeEmptyUndefinedFields?: boolean;
    /** Add missing fields from schema with defaults */
    addMissingFields: boolean;
    /** Sort fields: "schema" for note type definition order, "alphabetical" for A-Z, "none" to skip sorting */
    sortMode: "schema" | "alphabetical" | "none";
}

/** Placement of missing fields, or sort order for the entire frontmatter. */
export type MissingFrontmatterMode = "alphabetical" | "schema" | "append" | "prepend";

/**
 * Resolved root fields from fileClass definitions.
 */
export interface NoteTypeFieldInfo {
    /** Set of field names defined in the note type */
    definedFields: Set<string>;
    /** Map of field names to their default values */
    fieldDefaults: Map<string, unknown>;
    /** Ordered list of field names */
    fieldOrder: string[];
    /** Root definitions in effective order, including inherited fields. */
    fields: FieldDefinition[];
    /** Nested definitions retain their parent ID paths; never root properties. */
    nestedFields: FieldDefinition[];
}

/** A complete schema is required before removing any unknown property. */
export interface SchemaResolution {
    noteTypeInfo: NoteTypeFieldInfo | null;
    noteTypeNames: string[];
    schemaComplete: boolean;
    issues: string[];
    protectedFields: Set<string>;
}

/**
 * Metadata Menu field definition structure
 */
export interface FieldDefinition {
    id?: string;
    name: string;
    type: string;
    options?: Record<string, unknown> | unknown[];
    /** Parent field IDs, separated by four underscores; absent/empty at root. */
    path?: string;
}

/**
 * Note type definition frontmatter structure
 */
export interface NoteTypeDefinitionFrontmatter {
    fields?: FieldDefinition[];
    fieldsOrder?: string[];
    [key: string]: unknown;
}

/**
 * Active file with metadata
 */
export interface ActiveFileWithMeta {
    file: TFile;
    frontmatter: Record<string, unknown>;
}

/**
 * Cleanup analysis result
 */
export interface CleanupAnalysis {
    toRemove: Array<{
        key: string;
        value: unknown;
        isEmpty: boolean;
    }>;
    toAdd: string[];
}

/**
 * Cleanup statistics
 */
export interface CleanupStats {
    removed: string[];
    added: string[];
    preserved: string[];
}

/**
 * Default settings
 */
export const DEFAULT_SETTINGS: TypedNoteWorkflowsSettings = {
    schemaSource: "auto",
    noteTypesPath: null,
    noteTypesPathFallback: "system/schema/note-types",
    fields: {
        noteType: "",
        title: "title",
    },
    wrapAround: true,
    maxTitleLength: 120,
    pathMappings: [["^(.+)$", "content/$1"]],
    filenameMappings: [["^.*$", "{{ date }}--{{ title }}"]],
    titlePrefixDateProperties: [
        "date-indexed",
        "date-created",
        "created-date",
        "created",
        "date",
    ],
    dateFormat: "YYYY-MM-DDTHH:mm",
    defaultFieldSort: "schema",
    typedNoteSortDirection: "desc",
    catalogDir: "",
    catalogFilename: "{{ note-type }}.base",
    catalogRemapDisplayNames: true,
    catalogCtimeField: { enabled: true, displayName: "Date file created" },
    catalogMtimeField: { enabled: true, displayName: "Date file modified" },
    noteTypeAssignment: {
        targetNoteType: "",
        updateFileLocation: true,
        autoRename: true,
        autoReshelve: true,
        addMissingFields: true,
        removeFields: "empty",
        sortMode: "schema",
        newFieldsPosition: "append",
    },
};

/**
 * Default cleanup options
 */
export const DEFAULT_CLEANUP_OPTIONS: CleanupOptions = {
    preserveDefinedFields: true,
    removeUndefinedFields: false,
    addMissingFields: true,
    sortMode: "schema",
};
