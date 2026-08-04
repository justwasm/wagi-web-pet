export type WagiState =
    | "idle"
    | "running-right"
    | "running-left"
    | "waving"
    | "jumping"
    | "failed"
    | "waiting"
    | "running"
    | "review";

export type ChatResponder = (message: string) => string | Promise<string>;

export interface WebPetOptions {
    /** URL of a 1536×1872 Wagi Dog spritesheet. */
    spriteUrl?: string;
    /** Visual scale relative to the source atlas cells. */
    scale?: number;
    /** Starting page position. */
    position?: { left?: number; top?: number; right?: number; bottom?: number };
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

type Position = { left: number; top: number };

const CELL_WIDTH = 192;
const CELL_HEIGHT = 208;
const ATLAS_WIDTH = CELL_WIDTH * 8;
const ATLAS_HEIGHT = CELL_HEIGHT * 9;

const ANIMATIONS: Record<WagiState, { row: number; durations: number[] }> = {
    idle: { row: 0, durations: [280, 110, 110, 140, 140, 320] },
    "running-right": { row: 1, durations: [120, 120, 120, 120, 120, 120, 120, 220] },
    "running-left": { row: 2, durations: [120, 120, 120, 120, 120, 120, 120, 220] },
    waving: { row: 3, durations: [140, 140, 140, 280] },
    jumping: { row: 4, durations: [140, 140, 140, 140, 280] },
    failed: { row: 5, durations: [140, 140, 140, 140, 140, 140, 140, 240] },
    waiting: { row: 6, durations: [150, 150, 150, 150, 150, 260] },
    running: { row: 7, durations: [120, 120, 120, 120, 120, 220] },
    review: { row: 8, durations: [150, 150, 150, 150, 150, 280] }
};

const bundledSpriteUrl = (() => {
    if (typeof document === "undefined") return "src/web-pet/wagi-dog.webp";
    const script = document.currentScript as HTMLScriptElement | null;
    return script?.src
        ? new URL("./web-pet/wagi-dog.webp", script.src).toString()
        : "src/web-pet/wagi-dog.webp";
})();

const DEFAULT_OPTIONS: Required<Pick<WebPetOptions, "spriteUrl" | "scale">> & Omit<WebPetOptions, "spriteUrl" | "scale"> = {
    spriteUrl: bundledSpriteUrl,
    scale: 0.78,
    position: { right: 24, bottom: 20 },
    action: {
        randomMove: true,
        randomSay: true,
        firstGreet: true,
        randomMoveInterval: 26000,
        randomSayInterval: 36000
    },
    chat: { placeholder: "和 Wagi Dog 聊点什么…" },
    on: {}
};

/**
 * A browser renderer for the Codex Wagi Dog 8×9 desktop-pet atlas.
 * The rows, cell geometry, frame counts, and durations intentionally mirror
 * the desktop pet contract instead of inventing CSS-only replacement motion.
 */
class WebPet {
    public readonly options: WebPetOptions;

    private root!: HTMLElement;
    private sprite!: HTMLElement;
    private bubble!: HTMLElement;
    private bubbleText!: HTMLElement;
    private composer!: HTMLFormElement;
    private input!: HTMLInputElement;
    private state: WagiState = "idle";
    private frame = 0;
    private animationTimer?: number;
    private bubbleTimer?: number;
    private randomMoveTimer?: number;
    private randomSayTimer?: number;
    private stateResetTimer?: number;
    private dragging = false;
    private movedWhileDragging = false;
    private dragOffset = { x: 0, y: 0 };
    private readonly resizeHandler = () => {
        this.setPosition(this.clampPosition(this.getPosition()));
        if (!this.composer.hidden) this.positionComposer();
    };

    constructor(options: WebPetOptions = {}) {
        if (typeof window === "undefined" || typeof document === "undefined") {
            throw new Error("Wagi Dog can only run in a browser.");
        }

        this.options = {
            ...DEFAULT_OPTIONS,
            ...options,
            position: { ...DEFAULT_OPTIONS.position, ...options.position },
            action: { ...DEFAULT_OPTIONS.action, ...options.action },
            chat: { ...DEFAULT_OPTIONS.chat, ...options.chat },
            on: { ...DEFAULT_OPTIONS.on, ...options.on }
        };

        this.options.on?.created?.(this);
        this.mount();
        this.bindInteractions();
        window.addEventListener("resize", this.resizeHandler);
        this.setState("idle");
        this.scheduleAmbientActions();
        this.options.on?.mounted?.(this);
    }

    /** Change to one of the nine Codex desktop-pet states. */
    public setState(state: WagiState): this {
        this.state = state;
        this.frame = 0;
        this.startAnimationLoop();
        this.options.on?.stateChange?.(state);
        return this;
    }

    /** Show a Wagi-styled bubble above the pet. */
    public say(message: string, duration = 4300): this {
        window.clearTimeout(this.bubbleTimer);
        this.bubbleText.textContent = message;
        this.positionBubble();
        this.bubble.hidden = false;
        this.bubble.classList.add("is-visible");
        if (duration > 0) {
            this.bubbleTimer = window.setTimeout(() => this.hideBubble(), duration);
        }
        return this;
    }

    /** Open the built-in lightweight chat composer. */
    public openChat(): this {
        this.composer.hidden = false;
        this.composer.classList.add("is-open");
        this.positionComposer();
        this.setState("waiting");
        this.say("Wag! Tell me what you're building.", 0);
        window.setTimeout(() => this.input.focus(), 0);
        return this;
    }

    public closeChat(): this {
        this.composer.hidden = true;
        this.composer.classList.remove("is-open");
        this.hideBubble();
        this.setState("idle");
        return this;
    }

    /** Remove the pet and all scheduled timers. */
    public destroy(): void {
        window.clearTimeout(this.animationTimer);
        window.clearTimeout(this.bubbleTimer);
        window.clearTimeout(this.stateResetTimer);
        window.clearInterval(this.randomMoveTimer);
        window.clearInterval(this.randomSayTimer);
        window.removeEventListener("resize", this.resizeHandler);
        this.root.remove();
    }

    private mount(): void {
        this.root = document.createElement("aside");
        this.root.className = "wagi-pet";
        this.root.setAttribute("aria-label", "Wagi Dog desktop pet");

        this.sprite = document.createElement("div");
        this.sprite.className = "wagi-pet__sprite";
        this.sprite.setAttribute("role", "button");
        this.sprite.setAttribute("tabindex", "0");
        this.sprite.setAttribute("aria-label", "Interact with Wagi Dog");

        this.bubble = document.createElement("section");
        this.bubble.className = "wagi-pet__bubble";
        this.bubble.hidden = true;
        this.bubble.setAttribute("aria-live", "polite");
        this.bubbleText = document.createElement("p");
        this.bubbleText.className = "wagi-pet__bubble-text";
        this.bubble.append(this.bubbleText);

        this.composer = document.createElement("form");
        this.composer.className = "wagi-pet__composer";
        this.composer.hidden = true;
        this.composer.innerHTML = `
            <button class="wagi-pet__composer-close" type="button" aria-label="Close chat">×</button>
            <label class="wagi-pet__composer-label" for="wagi-chat">Chat with Wagi Dog</label>
            <div class="wagi-pet__composer-row">
                <input id="wagi-chat" maxlength="240" autocomplete="off" />
                <button type="submit" aria-label="Send message">↗</button>
            </div>
        `;
        this.input = this.composer.querySelector("input") as HTMLInputElement;
        this.input.placeholder = this.options.chat?.placeholder || "Say hi";
        this.composer.addEventListener("submit", (event) => {
            event.preventDefault();
            void this.sendChat();
        });
        this.composer.querySelector(".wagi-pet__composer-close")?.addEventListener("click", () => this.closeChat());

        const controls = document.createElement("div");
        controls.className = "wagi-pet__controls";
        controls.innerHTML = `<button type="button" data-action="chat">chat</button><button type="button" data-action="wave">wave</button>`;
        controls.addEventListener("click", (event) => {
            const action = (event.target as HTMLElement).getAttribute("data-action");
            if (action === "chat") this.openChat();
            if (action === "wave") this.runMoment("waving", 1500, "Wag wag!", 1900);
        });

        this.root.append(this.bubble, this.composer, this.sprite, controls);
        document.body.append(this.root);
        this.setPosition(this.initialPosition());
        this.renderFrame();
    }

    private bindInteractions(): void {
        this.sprite.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            this.dragging = true;
            this.movedWhileDragging = false;
            const rect = this.root.getBoundingClientRect();
            this.dragOffset = { x: event.clientX - rect.left, y: event.clientY - rect.top };
            this.sprite.setPointerCapture(event.pointerId);
            this.hideBubble();
        });

        this.sprite.addEventListener("pointermove", (event) => {
            if (!this.dragging) return;
            const current = this.getPosition();
            const next = this.clampPosition({ left: event.clientX - this.dragOffset.x, top: event.clientY - this.dragOffset.y });
            const direction = next.left >= current.left ? "running-right" : "running-left";
            if (Math.abs(next.left - current.left) + Math.abs(next.top - current.top) > 2) {
                this.movedWhileDragging = true;
                if (this.state !== direction) this.setState(direction);
                this.setPosition(next);
            }
        });

        const stopDrag = (event: PointerEvent) => {
            if (!this.dragging) return;
            this.dragging = false;
            if (this.sprite.hasPointerCapture(event.pointerId)) this.sprite.releasePointerCapture(event.pointerId);
            if (this.movedWhileDragging) {
                this.runMoment("waving", 900, "Nice spot!", 1700);
            } else {
                this.runMoment("jumping", 1000, "Boop!", 1600);
            }
        };
        this.sprite.addEventListener("pointerup", stopDrag);
        this.sprite.addEventListener("pointercancel", stopDrag);
        this.sprite.addEventListener("mouseenter", () => {
            if (!this.dragging && this.composer.hidden) this.setState("waving");
        });
        this.sprite.addEventListener("mouseleave", () => {
            if (!this.dragging && this.composer.hidden) this.setState("idle");
        });
        this.sprite.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                this.runMoment("jumping", 1000, "Boop!", 1600);
            }
        });
        this.sprite.addEventListener("contextmenu", (event) => {
            event.preventDefault();
            this.openChat();
        });
    }

    private startAnimationLoop(): void {
        window.clearTimeout(this.animationTimer);
        const tick = () => {
            this.renderFrame();
            const animation = ANIMATIONS[this.state];
            const duration = animation.durations[this.frame];
            this.frame = (this.frame + 1) % animation.durations.length;
            this.animationTimer = window.setTimeout(tick, duration);
        };
        tick();
    }

    private renderFrame(): void {
        const scale = this.options.scale || 1;
        const animation = ANIMATIONS[this.state];
        this.sprite.style.width = `${CELL_WIDTH * scale}px`;
        this.sprite.style.height = `${CELL_HEIGHT * scale}px`;
        this.sprite.style.backgroundImage = `url("${this.options.spriteUrl}")`;
        this.sprite.style.backgroundSize = `${ATLAS_WIDTH * scale}px ${ATLAS_HEIGHT * scale}px`;
        this.sprite.style.backgroundPosition = `${-this.frame * CELL_WIDTH * scale}px ${-animation.row * CELL_HEIGHT * scale}px`;
        this.root.dataset.state = this.state;
    }

    private scheduleAmbientActions(): void {
        const action = this.options.action || {};
        if (action.firstGreet) {
            window.setTimeout(() => this.runMoment("waving", 1500, "Hi! I'm Wagi Dog — ready to wag through your build.", 5000), 800);
        }
        if (action.randomMove) {
            this.randomMoveTimer = window.setInterval(() => this.roam(), action.randomMoveInterval || 26000);
        }
        if (action.randomSay) {
            this.randomSayTimer = window.setInterval(() => {
                if (!this.dragging && this.composer.hidden) {
                    const lines = ["Small runtime, big wag.", "Want to talk about WebAssembly?", "Still here, still compiling good vibes."];
                    this.say(lines[Math.floor(Math.random() * lines.length)]);
                }
            }, action.randomSayInterval || 36000);
        }
    }

    private roam(): void {
        if (this.dragging || !this.composer.hidden) return;
        const size = this.visualSize();
        const target = this.clampPosition({
            left: Math.round(20 + Math.random() * Math.max(0, window.innerWidth - size.width - 40)),
            top: Math.round(window.innerHeight * (0.48 + Math.random() * 0.36))
        });
        const current = this.getPosition();
        const state: WagiState = target.left >= current.left ? "running-right" : "running-left";
        const distance = Math.hypot(target.left - current.left, target.top - current.top);
        const duration = Math.min(2600, Math.max(800, distance * 5));
        this.setState(state);
        this.root.style.transition = `left ${duration}ms linear, top ${duration}ms linear`;
        requestAnimationFrame(() => this.setPosition(target));
        window.setTimeout(() => {
            this.root.style.transition = "";
            if (!this.dragging && this.composer.hidden) this.setState("idle");
        }, duration + 40);
    }

    private async sendChat(): Promise<void> {
        const message = this.input.value.trim();
        if (!message) return;
        this.input.value = "";
        this.input.disabled = true;
        this.setState("running");
        this.say("Wagi is thinking…", 0);
        try {
            const response = await this.resolveResponse(message);
            this.setState("review");
            this.say(response, 0);
            this.stateResetTimer = window.setTimeout(() => {
                if (!this.dragging) this.setState("idle");
            }, 2200);
        } catch {
            this.runMoment("failed", 1800, "My little runtime hiccupped. Try that once more?", 0);
        } finally {
            this.input.disabled = false;
            this.input.focus();
        }
    }

    private async resolveResponse(message: string): Promise<string> {
        if (this.options.chat?.responder) return this.options.chat.responder(message);
        await new Promise((resolve) => window.setTimeout(resolve, 420));
        const prompt = message.toLowerCase();
        if (/wasm|webassembly|wagi/.test(prompt)) return "Wag! Wagi keeps WebAssembly workloads small, fast, and ready to roam.";
        if (/hello|hi|你好|嗨/.test(prompt)) return "Hello! I'm Wagi Dog, your tiny runtime buddy.";
        if (/help|帮助|怎么/.test(prompt)) return "I can be dragged, petted, chatted with, and given your own async chat responder.";
        return "I heard you. My ears are compiling the best possible tail wag.";
    }

    private runMoment(state: WagiState, duration: number, message?: string, messageDuration = 2100): void {
        window.clearTimeout(this.stateResetTimer);
        this.setState(state);
        if (message) this.say(message, messageDuration);
        this.stateResetTimer = window.setTimeout(() => {
            if (!this.dragging && this.composer.hidden) this.setState("idle");
        }, duration);
    }

    private initialPosition(): Position {
        const size = this.visualSize();
        const configured = this.options.position || {};
        return this.clampPosition({
            left: configured.left ?? window.innerWidth - size.width - (configured.right ?? 24),
            top: configured.top ?? window.innerHeight - size.height - (configured.bottom ?? 20)
        });
    }

    private visualSize(): { width: number; height: number } {
        const scale = this.options.scale || 1;
        return { width: CELL_WIDTH * scale, height: CELL_HEIGHT * scale };
    }

    private getPosition(): Position {
        return { left: parseFloat(this.root.style.left) || 0, top: parseFloat(this.root.style.top) || 0 };
    }

    private setPosition(position: Position): void {
        this.root.style.left = `${position.left}px`;
        this.root.style.top = `${position.top}px`;
        this.positionBubble();
        if (!this.composer.hidden) this.positionComposer();
    }

    private clampPosition(position: Position): Position {
        const size = this.visualSize();
        return {
            left: Math.max(8, Math.min(position.left, window.innerWidth - size.width - 8)),
            top: Math.max(8, Math.min(position.top, window.innerHeight - size.height - 8))
        };
    }

    /**
     * Keep the composer beside the pet so the upward-facing reply bubble stays
     * readable. Prefer the side that fits the full panel, then the larger side.
     */
    private positionComposer(): void {
        const position = this.getPosition();
        const pet = this.visualSize();
        const composerWidth = Math.min(304, window.innerWidth * 0.76);
        const gutter = 24;
        const leftSpace = position.left;
        const rightSpace = window.innerWidth - position.left - pet.width;
        const placeLeft = rightSpace < composerWidth + gutter && leftSpace >= rightSpace;
        this.composer.classList.toggle("is-left", placeLeft);
        this.composer.classList.toggle("is-right", !placeLeft);
    }

    /**
     * Keep the reply bubble on-screen. Normally it expands leftward above the
     * pet; at the left edge it expands rightward and moves its tail with it.
     */
    private positionBubble(): void {
        const position = this.getPosition();
        const pet = this.visualSize();
        const bubbleWidth = Math.min(280, window.innerWidth * 0.68);
        const rightOffset = 34;
        const minimumViewportInset = 8;
        const wouldOverflowLeft = position.left + pet.width + rightOffset - bubbleWidth < minimumViewportInset;
        this.bubble.classList.toggle("is-right", wouldOverflowLeft);
    }

    private hideBubble(): void {
        window.clearTimeout(this.bubbleTimer);
        this.bubble.classList.remove("is-visible");
        this.bubble.hidden = true;
    }
}

export default WebPet;
export { ANIMATIONS, CELL_WIDTH, CELL_HEIGHT };
