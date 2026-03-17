/**
 * @file AlleqsZ "Future-Forge Elite" Wheel
 * @description Roată premium, neon-style, deterministic spin, UX elegant
 */

"use strict";

const WheelApp = (() => {

    // ================= 1. CONFIG =================
    const SEGMENTS = [
        { text: "1% Reducere", subtitle: "min. 50 Lei", chance: 20, img: "Photo/1pct.png" },
        { text: "5% Reducere", subtitle: "min. 90 Lei", chance: 20, img: "Photo/5pct.png" },
        { text: "Sos Gratuit", subtitle: "la orice meniu", chance: 15, img: "Photo/sos.png" },
        { text: "+1 Suc", subtitle: "meniu standard", chance: 8, img: "Photo/plus1suc.png" },
        { text: "+2 Crispy", subtitle: "min. 6 buc", chance: 6, img: "Photo/plus2crispy.png" },
        { text: "Voucher 5 Lei", subtitle: "urmatoarea comanda", chance: 6, img: "Photo/voucher5.png" },
        { text: "Upgrade Meniu", subtitle: "+1 produs", chance: 4, img: "Photo/upgrade.png" },
        { text: "Portie Cartofi", subtitle: "portie cartofi", chance: 10, img: "Photo/cartofi.png" },
        { text: "Mystery Prize", subtitle: "surpriza speciala", chance: 3, img: "Photo/mystery.png" },
        { text: "Meniu Gratuit", subtitle: "max 8 pcs", chance: 3, img: "Photo/meniu.png" }
    ];

    const CONFIG = {
        spinDuration: 5000,
        minRotations: 8,
        colors: {
            redDark: "#4a0008",
            redNeon: "#ff003c",
            blackCore: "#050505",
            blackEdge: "#1a1a1a",
            gold: "#FFD700"
        },
        centerRadius: 70,
        numLights: 24,
        storageKey: "lastSpinTimestamp",
        cooldown: 24 * 60 * 60 * 1000
    };

    // ================= 2. STATE =================
    let state = {
        rotation: 0,
        isSpinning: false,
        images: {},
        dpr: window.devicePixelRatio || 1,
        radius: 250,
        time: 0
    };

    const canvas = document.getElementById("wheelCanvas");
    const ctx = canvas.getContext("2d");
    const spinBtn = document.getElementById("spinBtn");
    const resultDiv = document.getElementById("result");

    // ================= 3. INIT =================
    const init = async () => {
        setupCanvas();
        await preloadImages();

        // Render doar când se rotește sau puls neon
        requestAnimationFrame(renderLoop);

        spinBtn.addEventListener("click", handleSpin);
        createResetButton();
        checkCooldown();
    };

    const setupCanvas = () => {
        const size = state.radius * 2;
        canvas.width = size * state.dpr;
        canvas.height = size * state.dpr;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
        ctx.scale(state.dpr, state.dpr);
    };

    const preloadImages = () => {
        return Promise.all(SEGMENTS.map(seg => {
            return new Promise(resolve => {
                const img = new Image();
                img.src = seg.img;
                img.onload = () => { state.images[seg.text] = img; resolve(); };
                img.onerror = () => { state.images[seg.text] = null; resolve(); };
            });
        }));
    };

    // ================= 4. RENDER LOOP =================
    const renderLoop = (timestamp) => {
        state.time = timestamp;
        drawWheel();
        requestAnimationFrame(renderLoop);
    };

    const drawWheel = () => {
        const cx = state.radius;
        const cy = state.radius;
        const arc = (2 * Math.PI) / SEGMENTS.length;
        const pulse = Math.sin(state.time / 250) * 6 + 6;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Glow exterior
        ctx.beginPath();
        ctx.arc(cx, cy, state.radius - 2, 0, Math.PI * 2);
        ctx.strokeStyle = CONFIG.colors.redNeon;
        ctx.lineWidth = 4;
        ctx.shadowBlur = 10 + pulse;
        ctx.shadowColor = CONFIG.colors.redNeon;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Felii + imagini + text
        SEGMENTS.forEach((seg, i) => {
            const angleStart = state.rotation + i * arc - Math.PI / 2;
            const angleEnd = angleStart + arc;
            const midAngle = (angleStart + angleEnd) / 2;

            // Gradient felie
            const isRed = i % 2 === 0;
            const grad = ctx.createRadialGradient(cx, cy, CONFIG.centerRadius, cx, cy, state.radius);
            grad.addColorStop(0, isRed ? CONFIG.colors.redDark : CONFIG.colors.blackCore);
            grad.addColorStop(1, isRed ? CONFIG.colors.redNeon : CONFIG.colors.blackEdge);

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, state.radius, angleStart, angleEnd);
            ctx.fillStyle = grad;
            ctx.fill();

            ctx.strokeStyle = "rgba(255,215,0,0.5)";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Imagine
            const img = state.images[seg.text];
            if (img) {
                const imgDist = state.radius * 0.65;
                const imgSize = state.radius * 0.32;
                const imgX = cx + Math.cos(midAngle) * imgDist;
                const imgY = cy + Math.sin(midAngle) * imgDist;

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.arc(cx, cy, state.radius, angleStart, angleEnd);
                ctx.clip();

                ctx.shadowBlur = 8;
                ctx.shadowColor = "rgba(0,0,0,0.6)";
                ctx.drawImage(img, imgX - imgSize / 2, imgY - imgSize / 2, imgSize, imgSize);
                ctx.restore();
            }

            // Text
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(midAngle);
            ctx.rotate(Math.PI / 2);
            ctx.textAlign = "center";

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px Arial";
            ctx.fillText(seg.text, 0, -state.radius + 38);

            ctx.fillStyle = CONFIG.colors.gold;
            ctx.font = "italic 12px Arial";
            ctx.fillText(seg.subtitle, 0, -state.radius + 53);
            ctx.restore();
        });

        drawCenter(cx, cy, pulse);
    };

    const drawCenter = (cx, cy, pulse) => {
        ctx.save();
        ctx.beginPath();
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, CONFIG.centerRadius);
        grad.addColorStop(0, "#111");
        grad.addColorStop(0.8, "#000");
        grad.addColorStop(1, "#222");
        ctx.arc(cx, cy, CONFIG.centerRadius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.shadowBlur = 12 + pulse / 2;
        ctx.shadowColor = CONFIG.colors.redNeon;
        ctx.fill();

        ctx.strokeStyle = CONFIG.colors.gold;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Beculețe centrale
        for (let i = 0; i < CONFIG.numLights; i++) {
            const angle = (i / CONFIG.numLights) * 2 * Math.PI;
            const x = cx + Math.cos(angle) * (CONFIG.centerRadius - 4);
            const y = cy + Math.sin(angle) * (CONFIG.centerRadius - 4);
            const isLit = (Math.floor(state.time / 100) % CONFIG.numLights) === i;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fillStyle = isLit ? "#ffffff" : CONFIG.colors.gold;
            ctx.shadowBlur = isLit ? 12 : 5;
            ctx.shadowColor = isLit ? "#ffffff" : CONFIG.colors.gold;
            ctx.fill();
        }

        ctx.restore();
    };

    // ================= 5. SPIN =================
    const handleSpin = () => {
        if (state.isSpinning || !canSpin()) return;

        state.isSpinning = true;
        spinBtn.disabled = true;
        resultDiv.innerText = "Calculând premiul...";

        const winnerIndex = calculateWinner();
        const arc = (2 * Math.PI) / SEGMENTS.length;
        const extraRot = 2 * Math.PI * CONFIG.minRotations;
        const targetAngle = (2 * Math.PI) - (winnerIndex * arc + arc / 2);
        const finalRotation = state.rotation + extraRot + (targetAngle - (state.rotation % (2 * Math.PI)));

        animateSpin(finalRotation, winnerIndex);
        registerSpin();
    };

    const calculateWinner = () => {
        const rand = Math.random() * 100;
        let cumulative = 0;
        for (let i = 0; i < SEGMENTS.length; i++) {
            cumulative += SEGMENTS[i].chance;
            if (rand < cumulative) return i;
        }
        return SEGMENTS.length - 1;
    };

    const animateSpin = (targetRot, index) => {
        const startTime = performance.now();
        const startRot = state.rotation;
        const delta = targetRot - startRot;

        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / CONFIG.spinDuration, 1);
            const ease = 1 - Math.pow(1 - progress, 4);
            state.rotation = startRot + delta * ease;

            drawWheel();

            if (progress < 1) requestAnimationFrame(step);
            else {
                state.isSpinning = false;
                state.rotation %= 2 * Math.PI;
                spinBtn.disabled = false;
                resultDiv.innerHTML = `<span style="color:#ff003c; text-shadow:0 0 10px #ff003c; font-size:24px;">
                    CÂȘTIGĂTOR: <span style="color:#FFD700">${SEGMENTS[index].text}</span></span>`;
                launchConfetti();
            }
        }
        requestAnimationFrame(step);
    };

    // ================= 6. COOLDOWN =================
    const canSpin = () => {
        const last = localStorage.getItem(CONFIG.storageKey);
        return !last || Date.now() - parseInt(last) > CONFIG.cooldown;
    };

    const registerSpin = () => localStorage.setItem(CONFIG.storageKey, Date.now().toString());

    const checkCooldown = () => {
        if (!canSpin()) {
            spinBtn.disabled = true;
            spinBtn.style.background = "#333";
            spinBtn.style.color = "#777";
            resultDiv.innerText = "ACCES BLOCAT: Așteaptă 24 de ore.";
        }
    };

    // ================= 7. RESET =================
    const createResetButton = () => {
        const reset = document.createElement("button");
        reset.innerText = "DEV: RESET 24H";
        reset.style.cssText = "background:#000;color:#ff003c;border:1px solid #ff003c;border-radius:4px;padding:5px 10px;margin:15px auto;display:block;cursor:pointer;font-size:12px;";
        reset.onclick = () => { localStorage.removeItem(CONFIG.storageKey); location.reload(); };
        document.querySelector(".wheel-container")?.appendChild(reset);
    };

    // ================= 8. CONFETTI =================
    const launchConfetti = () => {
        const end = Date.now() + 2000;
        (function frame() {
            if (Date.now() > end) return;
            for (let i = 0; i < 3; i++) {
                const c = document.createElement("div");
                c.style.position = "fixed";
                c.style.width = "6px";
                c.style.height = "10px";
                c.style.background = ["#ff0000", "#FFD700", "#ffffff"][Math.floor(Math.random() * 3)];
                c.style.left = Math.random() * window.innerWidth + "px";
                c.style.top = "-10px";
                c.style.zIndex = 9999;
                document.body.appendChild(c);
                let fall = 0;
                const drop = setInterval(() => {
                    fall += 3;
                    c.style.top = fall + "px";
                    if (fall > window.innerHeight) {
                        clearInterval(drop);
                        c.remove();
                    }
                }, 16);
            }
            requestAnimationFrame(frame);
        })();
    };

    return { init };
})();

document.addEventListener("DOMContentLoaded", WheelApp.init);
