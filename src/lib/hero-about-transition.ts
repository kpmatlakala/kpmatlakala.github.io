export function hasAdjacentHeroAboutSections(
  visibleSectionIds: readonly string[],
  index: number
): boolean {
  return (
    visibleSectionIds[index] === "hero" &&
    visibleSectionIds[index + 1] === "about"
  );
}

export function getVisibleSectionOrder(
  sectionOrder: readonly string[],
  hiddenSections: readonly string[],
  availableSectionIds: readonly string[]
): string[] {
  const hidden = new Set(hiddenSections);
  const available = new Set(availableSectionIds);

  return sectionOrder.filter(
    (sectionId) => !hidden.has(sectionId) && available.has(sectionId)
  );
}

export function getHeroAboutProgress(
  aboutTop: number,
  viewportHeight: number
): number {
  if (viewportHeight <= 0) {
    return 0;
  }

  return Math.min(1, Math.max(0, (viewportHeight - aboutTop) / viewportHeight));
}
