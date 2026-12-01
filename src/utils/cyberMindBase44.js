export class CyberMindBase44 {
    static ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*()-_";
    static BASE = BigInt(44);

    static encode(uint8Array) {
        if (!uint8Array || uint8Array.length === 0) return '';
        let hex = Array.from(uint8Array).map(b => b.toString(16).padStart(2, '0')).join('');
        let num = BigInt('0x' + hex);
        
        let res = [];
        while (num > 0n) {
            let rem = Number(num % this.BASE);
            num = num / this.BASE;
            res.push(this.ALPHABET[rem]);
        }
        // Base44 expects at least one character if num is 0
        if (res.length === 0) return this.ALPHABET[0];
        return res.reverse().join('');
    }

    static decode(str) {
        if (!str) return new Uint8Array(0);
        let num = 0n;
        for (let char of str) {
            let index = this.ALPHABET.indexOf(char);
            if (index === -1) throw new Error("Invalid Base44 character");
            num = num * this.BASE + BigInt(index);
        }
        
        let hex = num.toString(16);
        if (hex.length % 2 !== 0) hex = '0' + hex;
        
        let bytes = new Uint8Array(hex.length / 2);
        for (let i = 0; i < hex.length; i += 2) {
            bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
        }
        return bytes;
    }

    static encodeString(text) {
        return this.encode(new TextEncoder().encode(text));
    }

    static decodeString(encoded) {
        return new TextDecoder().decode(this.decode(encoded));
    }

    static generateHandshakeKey() {
        const rawKey = new Uint8Array(32);
        window.crypto.getRandomValues(rawKey);
        return this.encode(rawKey);
    }
}