import WebPet from './web-pet/web-pet';

// Expose as global for script tag usage
(globalThis as any).WebPet = WebPet;

export default WebPet;
export { WebPet };
