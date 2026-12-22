import sharp from "sharp";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="300" height="300">
<g stroke="#0a0a0a" stroke-width="4" fill="#ffd02f">
<path d="M50 24V10"/><circle cx="50" cy="10" r="6" fill="#ff6b9d"/>
<rect x="5" y="38" width="90" height="26" rx="7"/>
<rect x="25" y="74" width="50" height="24" rx="10"/><path d="M41 85h18" stroke-width="7"/>
<rect x="13" y="20" width="74" height="57" rx="16"/><rect x="20" y="29" width="60" height="41" rx="13" fill="#141622"/>
<path d="M36 43v7m28-7v7M46 59h8" stroke="#22d3ee" stroke-linecap="round" stroke-width="6"/>
<path d="M28 57h8m28 0h8" stroke="#ff6b9d"/>
</g></svg>`;
await sharp(Buffer.from(svg))
  .webp({ lossless: true })
  .toFile("public/tenz.webp");
const share = Buffer.from(
  `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#fff6e5"/><rect x="46" y="280" width="340" height="133" fill="#ffd02f" transform="rotate(-3 210 345)"/><g font-family="Arial,sans-serif" font-weight="900"><text x="52" y="258" font-size="126" letter-spacing="-7">PRAKHAR</text><text x="52" y="391" font-size="146">RAJ.</text><text x="59" y="492" font-size="36">Full-Stack &amp; Mobile Developer</text></g></svg>`,
);
await sharp(share)
  .composite([
    {
      input: await sharp("public/developer.webp").resize(535).toBuffer(),
      top: 48,
      left: 642,
    },
  ])
  .webp({ quality: 90 })
  .toFile("public/share.webp");
