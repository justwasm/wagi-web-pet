export type WagiState = "idle" | "running-right" | "running-left" | "waving" | "jumping" | "failed" | "waiting" | "running" | "review";
export type ChatResponder = (message: string) => string | Promise<string>;
export interface WebPetOptions {
    /** URL of a 1536×1872 Wagi Dog spritesheet. */
    spriteUrl?: string;
    /** Visual scale relative to the source atlas cells. */
    scale?: number;
    /** Starting page position. */
    position?: {
        left?: number;
        top?: number;
        right?: number;
        bottom?: number;
    };
    action?: {
        randomMove?: boolean;
        randomSay?: boolean;
        firstGreet?: boolean;
        randomMoveInterval?: number;
        randomSayInterval?: number;
    };
    chat?: {
        responder?: ChatResponder;
        placeholder?: string;
    };
    on?: {
        created?: (pet: WebPet) => void;
        mounted?: (pet: WebPet) => void;
        stateChange?: (state: WagiState) => void;
    };
}
declare const CELL_WIDTH = 192;
declare const CELL_HEIGHT = 208;
declare const ANIMATIONS: Record<WagiState, {
    row: number;
    durations: number[];
}>;
/**
 * A browser renderer for the Codex Wagi Dog 8×9 desktop-pet atlas.
 * The rows, cell geometry, frame counts, and durations intentionally mirror
 * the desktop pet contract instead of inventing CSS-only replacement motion.
 */
declare class WebPet {
    readonly options: WebPetOptions;
    private root;
    private sprite;
    private bubble;
    private bubbleText;
    private composer;
    private input;
    private state;
    private frame;
    private animationTimer?;
    private bubbleTimer?;
    private randomMoveTimer?;
    private randomSayTimer?;
    private stateResetTimer?;
    private dragging;
    private movedWhileDragging;
    private dragOffset;
    private readonly resizeHandler;
    constructor(options?: WebPetOptions);
    /** Change to one of the nine Codex desktop-pet states. */
    setState(state: WagiState): this;
    /** Show a Wagi-styled bubble above the pet. */
    say(message: string, duration?: number): this;
    /** Open the built-in lightweight chat composer. */
    openChat(): this;
    closeChat(): this;
    /** Remove the pet and all scheduled timers. */
    destroy(): void;
    private mount;
    private bindInteractions;
    private startAnimationLoop;
    private renderFrame;
    private scheduleAmbientActions;
    private roam;
    private sendChat;
    private resolveResponse;
    private runMoment;
    private initialPosition;
    private visualSize;
    private getPosition;
    private setPosition;
    private clampPosition;
    /**
     * Keep the composer beside the pet so the upward-facing reply bubble stays
     * readable. Prefer the side that fits the full panel, then the larger side.
     */
    private positionComposer;
    /**
     * Keep the reply bubble on-screen. Normally it expands leftward above the
     * pet; at the left edge it expands rightward and moves its tail with it.
     */
    private positionBubble;
    private hideBubble;
}
export default WebPet;
export { ANIMATIONS, CELL_WIDTH, CELL_HEIGHT };
//# sourceMappingURL=web-pet.d.ts.map