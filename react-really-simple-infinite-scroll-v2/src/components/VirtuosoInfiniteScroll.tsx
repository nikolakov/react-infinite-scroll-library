/* eslint-disable @typescript-eslint/no-explicit-any */
import { Virtuoso } from 'react-virtuoso';

type FooterProps = {
  context?: { hasMore: boolean; isLoading: boolean };
};

function Footer({ context }: FooterProps) {
  return context?.hasMore && context?.isLoading ? (
    <div style={{ textAlign: 'center' }}>Loading...</div>
  ) : null;
}

type Props = {
  data: any[];
  elementRenderer: (index: number, el: any) => React.ReactNode;
  onLoad: () => void;
  isLoading: boolean;
  hasMore?: boolean;
  displayInverse?: boolean;
  axis?: 'x' | 'y';
  customThreshold?: number;
  loadingComponent?: React.ComponentType<{ context?: any }>;
  onScroll?: (event: React.UIEvent<HTMLDivElement, UIEvent>) => void;
};

export const VirtuosoInfiniteScroll = ({
  data,
  elementRenderer,
  onLoad,
  isLoading,
  hasMore = true,
  displayInverse = false,
  // axis = 'y',
  // customThreshold,
  // loadingComponent,
  // onScroll,
  // style,
}: Props) => {
  return (
    <Virtuoso
      data={data}
      endReached={hasMore ? onLoad : undefined}
      itemContent={elementRenderer}
      components={{ Footer }}
      context={{ hasMore, isLoading }}
      reversed={displayInverse}
    />
  );
};
