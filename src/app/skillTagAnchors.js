function readInk(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);

  const { data, width, height } = ctx.getImageData(
    0, 0, canvas.width, canvas.height
  );

  function strength(x, y) {
    const index = (y * width + x) * 4;
    const gray = (data[index] + data[index + 1] + data[index + 2]) / 3;
    return (255 - gray) * data[index + 3] / 255;
  }

  return { width, height, strength };
}

function findString(ink) {
  const left = Math.floor(ink.width * 0.25);
  const right = Math.ceil(ink.width * 0.75);

  for (let y = 0; y < ink.height * 0.4; y++) {
    let sum = 0;
    let count = 0;

    for (let x = left; x < right; x++) {
      if (ink.strength(x, y) > 48 && ink.strength(x, y + 1) > 48) {
        sum += x;
        count++;
      }
    }

    if (count > 0) {
      return {
        x: (sum / count + 0.5) / ink.width,
        y: (y + 0.5) / ink.height
      };
    }
  }

  return null;
}

export function watchSkillTagAnchors(group, states) {
  const branch = group.querySelector(".ph-branch");
  if (!branch) return () => {};

  let active = true;
  let wood;
  const observer = new ResizeObserver(align);

  function align() {
    if (!active || !wood || !branch.offsetWidth) return;

    for (const state of states) {
      const { tag, pinX, pinY } = state;
      if (pinX == null || !tag.offsetHeight) continue;

      const stringX = tag.offsetLeft + pinX * tag.offsetWidth;
      const column = Math.round(
        (stringX - branch.offsetLeft) / branch.offsetWidth * (wood.width - 1)
      );

      if (column < 0 || column >= wood.width) continue;

      let best = 0;
      let row = -1;

      for (let y = 1; y < wood.height - 1; y++) {
        const score = wood.strength(column, y - 1)
                    + wood.strength(column, y)
                    + wood.strength(column, y + 1);

        if (score > best) {
          best = score;
          row = y;
        }
      }

      if (row < 0 || best < 90) continue;

      const woodY = branch.offsetTop
        + (row + 0.5) / wood.height * branch.offsetHeight;

      tag.style.top = `${woodY - pinY * tag.offsetHeight}px`;
      tag.style.transformOrigin = `${pinX * 100}% ${pinY * 100}%`;
    }
  }

  async function start() {
    const images = [branch, ...states.map(state => state.tag)];
    await Promise.all(images.map(image => image.decode()));
    if (!active) return;

    wood = readInk(branch);

    for (const state of states) {
      const tip = findString(readInk(state.tag));

      if (tip) {
        state.pinX = tip.x;
        state.pinY = tip.y;
      }

      observer.observe(state.tag);
    }

    observer.observe(group);
    observer.observe(branch);
    align();
  }

  start().catch(error => console.warn("Could not measure the skill artwork:", error));

  return () => {
    active = false;
    observer.disconnect();
  };
}