import { useCallback, useEffect, useRef } from 'react';

//Pure functions
function getScroll(container: HTMLDivElement, axis: 'x' | 'y') {
  const scrollProperty = axis === 'y' ? 'scrollTop' : 'scrollLeft';
  return container[scrollProperty];
}

function getClientDim(container: HTMLDivElement, axis: 'x' | 'y') {
  const clientDimProperty = axis === 'y' ? 'clientHeight' : 'clientWidth';
  return container[clientDimProperty];
}

function getScrollDim(container: HTMLDivElement, axis: 'x' | 'y') {
  const scrollDimProperty = axis === 'y' ? 'scrollHeight' : 'scrollWidth';
  return container[scrollDimProperty];
}

const calculateIfThresholdIsReached = (
  displayInverse: boolean,
  currentScroll: number,
  clientDim: number,
  scrollDim: number,
  threshold: number,
) => {
  if (!displayInverse) {
    return currentScroll + clientDim + threshold >= scrollDim;
  } else {
    return currentScroll <= threshold;
  }
};

function scrollTo(container: HTMLDivElement, axis: 'x' | 'y', value: number) {
  const scrollProperty = axis === 'y' ? 'scrollTop' : 'scrollLeft';
  container[scrollProperty] = value;
}

function scrollToTop(container: HTMLDivElement, axis: 'x' | 'y') {
  scrollTo(container, axis, 0);
}

function scrollToBottom(container: HTMLDivElement, axis: 'x' | 'y') {
  scrollTo(container, axis, getScrollDim(container, axis));
}

type Props = {
  children: React.ReactElement[];
  onLoad: () => void;
  isLoading: boolean;
  length: number;
  hasMore?: boolean;
  displayInverse?: boolean;
  axis?: 'x' | 'y';
  customThreshold?: number;
  loadingComponent?: React.ReactElement;
  onScroll?: (event: React.UIEvent<HTMLDivElement, UIEvent>) => void;
} & React.HTMLAttributes<HTMLDivElement>;

export function ReallySimpleInfiniteScroll({
  children,
  onLoad,
  isLoading,
  length,
  hasMore = true,
  displayInverse = false,
  axis = 'y',
  customThreshold,
  loadingComponent,
  onScroll,
  style,
  ...rest
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const hasScrolledToStart = useRef(false);
  const isLoadingRef = useRef(false);
  const prevScroll = useRef<number | null>(null);
  const isLoadBlocked = useRef(false);

  const saveScrollPosition = useCallback(
    (
      displayInverse: boolean,
      currentScroll: number,
      clientDim: number,
      scrollDim: number,
    ) => {
      prevScroll.current = displayInverse
        ? scrollDim - (currentScroll + clientDim)
        : currentScroll;
    },
    [],
  );

  // scroll to start after initial load
  useEffect(() => {
    if (ref.current && length > 0 && hasScrolledToStart.current === false) {
      displayInverse
        ? scrollToBottom(ref.current, axis)
        : scrollToTop(ref.current, axis);

      hasScrolledToStart.current = true;
    }
  }, [length, axis, displayInverse]);

  // recreate scroll position after new load
  useEffect(() => {
    const container = ref.current;

    if (container && prevScroll.current !== null) {
      const scrollDim = getScrollDim(container, axis);
      const clientDim = getClientDim(container, axis);

      const targetScroll = displayInverse
        ? scrollDim - (prevScroll.current + clientDim)
        : prevScroll.current;

      scrollTo(container, axis, targetScroll);
    }
  }, [length, displayInverse, axis]);

  useEffect(() => {
    if (isLoading === false) {
      isLoadingRef.current = false;
    }
  }, [isLoading]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = ref.current;

    onScroll && onScroll(e);

    if (container && hasMore && !isLoadingRef.current) {
      const currentScroll = getScroll(container, axis);
      const clientDim = getClientDim(container, axis);
      const scrollDim = getScrollDim(container, axis);

      saveScrollPosition(displayInverse, currentScroll, clientDim, scrollDim);

      const threshold =
        customThreshold === undefined ? clientDim / 2 : customThreshold;

      const isThresholdReached = calculateIfThresholdIsReached(
        displayInverse,
        currentScroll,
        clientDim,
        scrollDim,
        threshold,
      );

      if (isThresholdReached) {
        if (!isLoadBlocked.current) {
          isLoadingRef.current = true;
          isLoadBlocked.current = true;
          onLoad();
        }
      } else {
        // allow new load only if the user has first moved away from the threshold

        // covers the edge case where the user has reached the end (no new or very few new items
        // on the last load) and no "hasMore" property has been passed so we can't know
        // we should stop loading
        isLoadBlocked.current = false;
      }
    }
  };

  return (
    <div
      {...rest}
      style={{ overflow: 'auto', ...style }}
      ref={ref}
      onScroll={handleScroll}
    >
      {displayInverse && isLoading && loadingComponent}
      {children}
      {!displayInverse && isLoading && loadingComponent}
    </div>
  );
}
