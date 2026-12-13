function merge(left, right, compare) {
  const result = [];

  let leftIndex = 0;
  let rightIndex = 0;

  while (
    leftIndex < left.length &&
    rightIndex < right.length
  ) {
    const comparison = compare(
      left[leftIndex],
      right[rightIndex]
    );

    if (comparison <= 0) {
      result.push(left[leftIndex]);
      leftIndex += 1;
    } else {
      result.push(right[rightIndex]);
      rightIndex += 1;
    }
  }

  while (leftIndex < left.length) {
    result.push(left[leftIndex]);
    leftIndex += 1;
  }

  while (rightIndex < right.length) {
    result.push(right[rightIndex]);
    rightIndex += 1;
  }

  return result;
}

export function mergeSort(items, compare) {
  const copy = [...items];

  if (copy.length <= 1) {
    return copy;
  }

  const middle = Math.floor(
    copy.length / 2
  );

  const left = mergeSort(
    copy.slice(0, middle),
    compare
  );

  const right = mergeSort(
    copy.slice(middle),
    compare
  );

  return merge(left, right, compare);
}