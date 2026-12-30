const COURSE_PATTERNS = Object.freeze({
  10: Object.freeze([
    Object.freeze([2, 2, 2, 2, 2]),
    Object.freeze([1, 2, 2, 2, 2, 1])
  ])
});

export function getBabelMasonryUnitCount() {
  return 10;
}

export function getBabelMasonryPattern(courseIndex = 0) {
  return [...COURSE_PATTERNS[10][Math.abs(Math.floor(Number(courseIndex) || 0)) % 2]];
}

/**
 * Builds compact alternating ten-unit courses. Offset joints keep each
 * level interlocked while older courses form the wider foundation.
 */
export function buildBabelMasonryCourses(oldestFirstBlocks) {
  const source = Array.isArray(oldestFirstBlocks) ? oldestFirstBlocks : [];
  const courses = [];
  let offset = 0;
  let courseIndex = 0;
  while (offset < source.length) {
    const pattern = getBabelMasonryPattern(courseIndex);
    const courseBlocks = source.slice(offset, offset + pattern.length);
    const bricks = courseBlocks.map((block, index) => ({
      block,
      index: offset + index,
      span: pattern[index],
      kind: pattern[index] === 1 ? "closure" : "stretcher"
    }));
    courses.push({
      index: courseIndex,
      unitCount: 10,
      spans: pattern.slice(0, courseBlocks.length),
      bricks,
      isComplete: courseBlocks.length === pattern.length
    });
    offset += courseBlocks.length;
    courseIndex += 1;
  }
  return courses;
}
