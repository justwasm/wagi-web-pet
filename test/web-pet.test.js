import { afterEach, describe, expect, jest, test } from "@jest/globals";
import WebPet from "../index.js";

describe("Wagi Dog web pet", () => {
    let pet;
    const initialViewport = { width: window.innerWidth, height: window.innerHeight };

    const setViewport = (width, height) => {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width, writable: true });
        Object.defineProperty(window, "innerHeight", { configurable: true, value: height, writable: true });
    };

    afterEach(() => {
        pet?.destroy();
        document.body.innerHTML = "";
        setViewport(initialViewport.width, initialViewport.height);
    });

    test("mounts the Wagi Dog sprite renderer", () => {
        pet = new WebPet({ action: { firstGreet: false, randomMove: false, randomSay: false } });

        const sprite = document.querySelector(".wagi-pet__sprite");
        expect(sprite).not.toBeNull();
        expect(sprite.style.backgroundImage).toContain("wagi-dog.webp");
        expect(sprite.style.backgroundSize).toBe("1198.08px 1460.16px");
    });

    test("maps the desktop review state to the ninth atlas row", () => {
        pet = new WebPet({ action: { firstGreet: false, randomMove: false, randomSay: false }, scale: 1 });
        pet.setState("review");

        const sprite = document.querySelector(".wagi-pet__sprite");
        expect(sprite.style.backgroundPosition).toBe("0px -1664px");
    });

    test("opens and closes the built-in chat composer", () => {
        pet = new WebPet({
            position: { left: 8, top: 160 },
            action: { firstGreet: false, randomMove: false, randomSay: false }
        });
        pet.openChat();

        const composer = document.querySelector(".wagi-pet__composer");
        expect(composer.hidden).toBe(false);
        expect(composer.classList).toContain("is-right");
        expect(document.querySelector(".wagi-pet").dataset.state).toBe("waiting");

        pet.closeChat();
        expect(composer.hidden).toBe(true);
    });

    test("moves chat to the left side when Wagi Dog is near the right edge", () => {
        pet = new WebPet({
            position: { left: window.innerWidth - 160, top: 160 },
            action: { firstGreet: false, randomMove: false, randomSay: false }
        });
        pet.openChat();

        expect(document.querySelector(".wagi-pet__composer").classList).toContain("is-left");
    });

    test("moves chat below Wagi Dog when neither side has enough space", () => {
        setViewport(440, 768);
        pet = new WebPet({
            position: { left: 145, top: 120 },
            action: { firstGreet: false, randomMove: false, randomSay: false }
        });
        pet.openChat();

        expect(document.querySelector(".wagi-pet__composer").classList).toContain("is-below");
    });

    test("moves Wagi Dog up so a below chat panel fits", () => {
        setViewport(440, 520);
        const startingTop = 350;
        pet = new WebPet({
            position: { left: 145, top: startingTop },
            action: { firstGreet: false, randomMove: false, randomSay: false }
        });
        pet.openChat();

        const root = document.querySelector(".wagi-pet");
        expect(document.querySelector(".wagi-pet__composer").classList).toContain("is-below");
        expect(parseFloat(root.style.top)).toBeLessThan(startingTop);
    });

    test("expands the reply bubble rightward when Wagi Dog is near the left edge", () => {
        pet = new WebPet({
            position: { left: 0, top: 160 },
            action: { firstGreet: false, randomMove: false, randomSay: false }
        });
        pet.say("Wag!");

        expect(document.querySelector(".wagi-pet__bubble").classList).toContain("is-right");
    });

    test("keeps the reply bubble leftward when Wagi Dog is near the right edge", () => {
        pet = new WebPet({
            position: { left: window.innerWidth - 160, top: 160 },
            action: { firstGreet: false, randomMove: false, randomSay: false }
        });
        pet.say("Wag!");

        expect(document.querySelector(".wagi-pet__bubble").classList).not.toContain("is-right");
    });

    test("runs lifecycle and state callbacks", () => {
        const created = jest.fn();
        const mounted = jest.fn();
        const stateChange = jest.fn();
        pet = new WebPet({
            action: { firstGreet: false, randomMove: false, randomSay: false },
            on: { created, mounted, stateChange }
        });
        pet.setState("jumping");

        expect(created).toHaveBeenCalledWith(pet);
        expect(mounted).toHaveBeenCalledWith(pet);
        expect(stateChange).toHaveBeenLastCalledWith("jumping");
    });
});
