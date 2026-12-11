// 3DnaKlik fork: the types of the three functions the AI panel imports from the pure settings module.
export function lookupShapeSettings(schema: unknown, allKinds: string[], requested?: unknown, requestedTopics?: unknown): unknown;
export function unknownShapeSettings(args: unknown, options: { schema: object; toolProperties: object }): string[];
export function flattenShapeSettings(args: unknown, options: { schema: object; toolProperties: object; kind?: string }): Record<string, unknown>;
