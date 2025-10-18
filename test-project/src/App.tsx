import { useState, useCallback, useEffect, useMemo } from "react";
import "./App.css";
import {
  // ReallySimpleInfiniteScroll,
  VirtuosoInfiniteScroll,
} from "react-really-simple-infinite-scroll-v2";
// import { Spinner } from "./components/UI/Spinner";

type Item = {
  id: number;
  label: string;
};

let itemId = 0;

const generateMoreItems: (numberOfItemsToGenerate: number) => Item[] = (
  numberOfItemsToGenerate
) => {
  console.log("generateMoreItems");
  const items: { id: number; label: string }[] = [];
  if (itemId > 99) return items;
  for (let i = 0; i < numberOfItemsToGenerate; i++) {
    itemId++;
    items.push({
      id: itemId,
      label: `Item ${itemId}`,
    });
  }
  return items;
};

function App() {
  // const [displayInverse, setDisplayInverse] = useState(false);
  const [isInfiniteLoading, setIsInfiniteLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);

  const onInfiniteLoadCallback = useCallback(() => {
    setIsInfiniteLoading(true);
    setTimeout(() => {
      const moreItems = generateMoreItems(25);
      setItems((items) => items.concat(moreItems));
      setIsInfiniteLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    onInfiniteLoadCallback();
  }, [onInfiniteLoadCallback]);

  const hasMore = useMemo(() => items.length < 100, [items.length]);

  return (
    <div className="app">
      {/* <ReallySimpleInfiniteScroll
        hasMore={hasMore}
        className={`infinite-scroll`}
        length={items.length}
        loadingComponent={
          <div className="loading-component">
            <div className="spinner">
              <Spinner />
            </div>{" "}
            <span>Loading...</span>
          </div>
        }
        isLoading={isInfiniteLoading}
        onLoad={onInfiniteLoadCallback}
        displayInverse={displayInverse}
      >
        {(displayInverse ? [...items].reverse() : items).map((item) => (
          <div key={item.id} className="item">
            {item.label}
          </div>
        ))}
      </ReallySimpleInfiniteScroll> */}
      <div className="infinite-scroll">
        <VirtuosoInfiniteScroll
          isLoading={isInfiniteLoading}
          hasMore={hasMore}
          onLoad={onInfiniteLoadCallback}
          // displayInverse={displayInverse}
          // loadingComponent={
          //   <div className="loading-component">
          //     <div className="spinner">
          //       <Spinner />
          //     </div>{" "}
          //     <span>Loading...</span>
          //   </div>
          // }
          data={items}
          elementRenderer={(_index, item) => (
            <div key={item.id} className="item">
              {item.label}
            </div>
          )}
        />
      </div>
      <div>
        {/* <button
          onClick={() => setDisplayInverse((displayInverse) => !displayInverse)}
        >
          Toggle displayInverse
        </button> */}
      </div>
    </div>
  );
}

export default App;
