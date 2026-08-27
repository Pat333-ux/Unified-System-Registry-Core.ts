// Unified-System-Registry-Core.ts
// Canonical registry for Beast System 3.0 providing:
// - Engine index
// - Invariant registry
// - Phase bindings
// - Dependency mapping
// - Deterministic system cohesion

export type EngineId = string;
export type InvariantId = string;
export type PhaseId =
  | "init"
  | "identity"
  | "temporal"
  | "resonance"
  | "equilibrium"
  | "governance"
  | "execution"
  | "ledger"
  | "finalization";

export interface EngineDeclaration {
  id: EngineId;
  purpose: string;
  invariants: ReadonlyArray<InvariantId>;
  phases: ReadonlyArray<PhaseId>;
  dependsOn: ReadonlyArray<EngineId>;
}

export interface InvariantDeclaration {
  id: InvariantId;
  description: string;
  domain: string;
}

export class UnifiedSystemRegistry {
  private engines = new Map<EngineId, EngineDeclaration>();
  private invariants = new Map<InvariantId, InvariantDeclaration>();

  registerInvariant(inv: InvariantDeclaration): void {
    if (this.invariants.has(inv.id)) {
      throw new Error(`Invariant already registered: ${inv.id}`);
    }
    this.invariants.set(inv.id, inv);
  }

  registerEngine(engine: EngineDeclaration): void {
    if (this.engines.has(engine.id)) {
      throw new Error(`Engine already registered: ${engine.id}`);
    }
    for (const inv of engine.invariants) {
      if (!this.invariants.has(inv)) {
        throw new Error(`Missing invariant: ${inv}`);
      }
    }
    this.engines.set(engine.id, engine);
  }

  listEngines(): ReadonlyArray<EngineDeclaration> {
    return Array.from(this.engines.values());
  }

  listInvariants(): ReadonlyArray<InvariantDeclaration> {
    return Array.from(this.invariants.values());
  }

  enginesForPhase(phase: PhaseId): ReadonlyArray<EngineDeclaration> {
    return this.listEngines().filter(e => e.phases.includes(phase));
  }

  dependenciesOf(engineId: EngineId): ReadonlyArray<EngineId> {
    const engine = this.engines.get(engineId);
    if (!engine) throw new Error(`Engine not found: ${engineId}`);
    return engine.dependsOn;
  }
}

// Example wiring
export function createRegistry(): UnifiedSystemRegistry {
  const reg = new UnifiedSystemRegistry();

  reg.registerInvariant({
    id: "INV.IDENTITY.ANCHORED",
    description: "Identity must be anchored before execution.",
    domain: "identity"
  });

  reg.registerInvariant({
    id: "INV.LEDGER.IMMUTABLE",
    description: "All transitions must anchor immutably to the ledger.",
    domain: "ledger"
  });

  reg.registerEngine({
    id: "ENGINE.IDENTITY.CORE",
    purpose: "Identity anchoring and credential binding.",
    invariants: ["INV.IDENTITY.ANCHORED"],
    phases: ["identity"],
    dependsOn: []
  });

  reg.registerEngine({
    id: "ENGINE.LEDGER.CORE",
    purpose: "Ledger anchoring and historical preservation.",
    invariants: ["INV.LEDGER.IMMUTABLE"],
    phases: ["ledger"],
    dependsOn: ["ENGINE.IDENTITY.CORE"]
  });

  return reg;
}
