import { animate } from "motion";

const assetHashes = [
  "5dad6d66",
  "6e1e98fb",
  "80a7ff9d",
  "6f33cb6e",
  "2d5de098",
  "210d58d4",
  "0f5e8956",
  "7051b5b1",
];

function modularInverse(value, modulus) {
  value = ((value % modulus) + modulus) % modulus;
  for (let candidate = 1; candidate < modulus; candidate += 1) {
    if ((value * candidate) % modulus === 1) return candidate;
  }
  return 1;
}

function assetHashIndex(index) {
  return (((index - 3) * modularInverse(5, 8)) % 8 + 8) % 8;
}

function assetPath(index) {
  return `/img/${assetHashes[assetHashIndex(index)]}.png`;
}

function assetChecksum(...assetIds) {
  const encodeCharacter = (code) =>
    (code & 15) + ((((code >> 6) << 3) | (code >> 6)));

  let checksum = 0;
  for (const assetId of assetIds) {
    let value = 0;
    for (const character of assetId) {
      value = (value << 4) | encodeCharacter(character.charCodeAt(0));
    }
    checksum ^= value;
  }
  return checksum >>> 0;
}

function pageAssetChecksum() {
  const assetIds = [...document.querySelectorAll("[data-asset-id]")].map(
    (element) => element.dataset.assetId ?? "",
  );
  return assetChecksum(...new Set(assetIds));
}

function assetSequenceDigits(timestamp, checksum) {
  let digits = Math.max(0, Math.floor(checksum - timestamp / 1000))
    .toString()
    .split("");

  while (digits.length < 8) digits.unshift("0");
  return digits.slice(0, 8).map(Number);
}

function preloadAssets() {
  return Promise.all(
    assetHashes.map(
      (_, index) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = image.onerror = () => resolve();
          image.src = assetPath(index);
        }),
    ),
  );
}

function fadeReplaceImage(image, nextPath) {
  animate(image, { opacity: [1, 0] }, { duration: 0.1 })
    .then(
      () =>
        new Promise((resolve) => {
          image.onload = image.onerror = () => {
            image.onload = image.onerror = null;
            resolve();
          };
          image.src = nextPath;
        }),
    )
    .then(() => animate(image, { opacity: [0, 1] }, { duration: 0.1 }));
}

function refreshAssetImages(checksum) {
  assetSequenceDigits(Date.now(), checksum).forEach((assetIndex, index) => {
    const image = document.getElementById(`i${index + 1}`);
    const expectedPath = assetPath(assetIndex);
    if (new URL(image.src).pathname !== expectedPath) {
      fadeReplaceImage(image, expectedPath);
    }
  });
}

async function monitorAssetImages() {
  await preloadAssets();
  const checksum = pageAssetChecksum();
  refreshAssetImages(checksum);
  setInterval(() => refreshAssetImages(checksum), 1000);
}

const icon = document.querySelector(".icon-icon");
const glowElements = document.querySelectorAll(".glow");
const textCharacters = [...document.querySelectorAll(".text-char")].sort(
  () => Math.random() - 0.5,
);
const fadeWrappers = [...document.querySelectorAll(".fade-wrapper")].sort(
  () => Math.random() - 0.5,
);
const glyphs = [...document.querySelectorAll(".glyph")].sort(
  () => Math.random() - 0.5,
);

async function runPageAnimations() {
  void monitorAssetImages();

  glyphs.forEach((glyph) => {
    animate(
      glyph,
      {
        rotate: ["0rad", `${Math.random() * 0.1 - 0.05}rad`],
        y: ["0px", `${Math.random() * 16 - 8}px`],
      },
      {
        duration: 5 + Math.random() * 5,
        repeat: Infinity,
        repeatType: "mirror",
      },
    );
  });

  const bodyFadeIn = { opacity: [0, 1] };
  const glowFadeIn = { opacity: [0, 1] };
  const iconFadeIn = { opacity: [0, 1] };
  const wrapperFadeIn = { opacity: [0, 1] };
  const sequence = [
    [document.body, bodyFadeIn, { duration: 2 }],
    [glowElements, glowFadeIn, { duration: 2, at: "-1" }],
    [icon, iconFadeIn, { duration: 2, at: "-0.5" }],
    ...fadeWrappers.map((element, index) => [
      element,
      wrapperFadeIn,
      {
        duration: 2,
        delay: 1 + Math.random() * 2,
        at: index > 0 ? "<" : undefined,
      },
    ]),
    ...textCharacters.map((element, index) => [
      element,
      {
        transform: ["translateY(5px)", "translateY(0px)"],
        opacity: [0, 1],
      },
      {
        duration: 1.5,
        delay: Math.random() * 3,
        at: index > 0 ? "<" : undefined,
      },
    ]),
  ];

  await animate(sequence);
}

window.onload = async () => {
  await runPageAnimations();
};
