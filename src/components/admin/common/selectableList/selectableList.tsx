import React, { ReactElement, useState } from "react";
import { Admin } from "~/utils/type";
import s from "~/components/admin/common/selectableList/adminList.module.css";
import useOnClickOutside from "~/components/hooks/useOnClickOutside";
import useListSelection from "~/components/hooks/useListSelection";
import useKeyboard from "~/components/hooks/useKeyboard";
import { MESSAGE } from "~/constants/admin";
import { TYPE } from "~/db/schema";

interface SelectableListProps<T extends Admin> {
  items: T[];
  renderRow: (item: T, index: number) => React.ReactNode;
  onDoubleClick: (item: T) => void;
  renderFilter?: (
    getFilteredItems: (filteredItems: T[]) => void,
  ) => React.ReactNode;
}

export default function SelectableList<T extends Admin>({
  items,
  renderRow,
  renderFilter,
  onDoubleClick,
}: SelectableListProps<T>): ReactElement {
  const { ref, isOutside } = useOnClickOutside();
  const { selectedIndex, decrease, increase, setSelectedIndex } =
    useListSelection(items);
  useKeyboard("ArrowUp", decrease, !isOutside);
  useKeyboard("ArrowDown", increase, !isOutside);
  const isCategory = items[0]?.type === TYPE.CATEGORY;
  const [filteredItems, setFilteredItems] = useState<T[]>(items);
  const itemsToRender = renderFilter ? filteredItems : items;

  return (
    <div className="inputContainer">
      {renderFilter && renderFilter(setFilteredItems)}
      <div
        ref={ref}
        className={`${isCategory ? s.categoryListWrapper : s.itemListWrapper} ${s.listWrapper} list`}
      >
        <ul>
          {itemsToRender.map((item, i) => {
            const isModifiable = item.id !== 0;
            return (
              <li
                key={item.id}
                className={`${i === selectedIndex ? "selected" : ""} ${s.itemList}`}
                style={{
                  opacity: isOutside && i === selectedIndex ? "60%" : undefined,
                  cursor: isModifiable ? "pointer" : undefined,
                }}
                onClick={() => setSelectedIndex(i)}
                onDoubleClick={() =>
                  isModifiable ? onDoubleClick(item) : undefined
                }
                title={
                  isModifiable
                    ? "Double-click pour modifier"
                    : "Ne peut pas être modifié"
                }
                role={isModifiable ? "button" : undefined}
              >
                {renderRow(item, i)}
              </li>
            );
          })}
        </ul>
      </div>
      {isCategory && <h5>{MESSAGE.category}</h5>}
    </div>
  );
}
