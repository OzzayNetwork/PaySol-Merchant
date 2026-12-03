/**
 * Compress and resize a user-selected image file to a lightweight WebP/JPEG data URL
 * suitable for poster sidebar backgrounds and saved menu preferences.
 */
export function resizeImageToDataUrl(file, { maxWidth = 520, maxHeight = 1100, quality = 0.74 } = {}) {
    return new Promise((resolve, reject) => {
        if (!file || typeof FileReader === "undefined") {
            reject(new Error("Invalid image file."));
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read selected image."));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("Unsupported image format."));
            img.onload = () => {
                let { width, height } = img;
                const scale = Math.min(1, maxWidth / width, maxHeight / height);
                width = Math.max(1, Math.round(width * scale));
                height = Math.max(1, Math.round(height * scale));

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve(String(reader.result || ""));
                    return;
                }
                ctx.drawImage(img, 0, 0, width, height);
                let out = canvas.toDataURL("image/webp", quality);
                if (!out || out.length > 52000 || !out.startsWith("data:image/webp")) {
                    out = canvas.toDataURL("image/jpeg", 0.72);
                }
                resolve(out);
            };
            img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
    });
}
