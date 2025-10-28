import type { Draw } from '../types';

const SALT = 'wingo_salt_v1';
const ITERATIONS = 250000;

async function deriveKey(pass: string): Promise<CryptoKey> {
    const enc = new TextEncoder().encode(pass);
    const salt = new TextEncoder().encode(SALT);
    const keyMaterial = await crypto.subtle.importKey('raw', enc, { name: 'PBKDF2' }, false, ['deriveKey']);
    return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
    const bin = window.atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
        arr[i] = bin.charCodeAt(i);
    }
    return arr.buffer;
}

export async function saveToLocalEncrypted(pass: string, history: Draw[]): Promise<void> {
    if (!pass) {
        alert('Enter passphrase');
        return;
    }
    try {
        const key = await deriveKey(pass);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const enc = new TextEncoder().encode(JSON.stringify(history));
        const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc);
        const blob = arrayBufferToBase64(ct);
        const ivb = arrayBufferToBase64(iv);
        localStorage.setItem('wingo_history_enc', JSON.stringify({ iv: ivb, data: blob }));
        alert(`Saved encrypted (${history.length} entries)`);
    } catch (e) {
        console.error(e);
        alert('Failed to save encrypted data.');
    }
}

export async function loadFromLocalEncrypted(pass: string): Promise<Draw[] | null> {
    try {
        const raw = localStorage.getItem('wingo_history_enc');
        if (!raw) {
            alert('No encrypted data saved');
            return null;
        }
        const j = JSON.parse(raw);
        const iv = base64ToArrayBuffer(j.iv);
        const ct = base64ToArrayBuffer(j.data);
        const key = await deriveKey(pass);
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
        const txt = new TextDecoder().decode(pt);
        const hist = JSON.parse(txt) as Draw[];
        alert(`Loaded encrypted history (${hist.length} entries)`);
        return hist.slice(0, 500);
    } catch (e) {
        console.error(e);
        alert('Failed to load/decrypt. Wrong pass?');
        return null;
    }
}
