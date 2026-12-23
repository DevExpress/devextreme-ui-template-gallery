import React, { useEffect, useRef, useCallback, useMemo } from 'react';

import { TreeView, TreeViewRef, TreeViewTypes } from 'devextreme-react/tree-view';

import { AppFooter } from '../..';
import { navigation } from '../../../app-navigation';
import { useNavigation } from '../../../contexts/navigation';
import { useScreenSize } from '../../../utils/media-query';

import type { SideNavigationItem, SideNavigationMenuProps } from '../../../types';

import './SideNavigationMenu.scss';

import * as events from 'devextreme/events';

export type { SideNavigationItem };

type MenuNode = TreeViewTypes.Node<SideNavigationItem, string>;

const findNode = (nodes: MenuNode[] | undefined, key: string): MenuNode | undefined => {
  for (const node of nodes ?? []) {
    const found = node.key === key ? node : findNode(node.children, key);
    if (found) {
      return found;
    }
  }
  return undefined;
};

export const SideNavigationMenu = (
  props: React.PropsWithChildren<SideNavigationMenuProps>
) => {
  const { children, selectedItemChanged, openMenu, compactMode, onMenuReady } =
    props;

  const { isLarge } = useScreenSize();
  function normalizePath() {
    return navigation.map((item) => ({
      ...item,
      expanded: isLarge,
      path: item.path && !/^\//.test(item.path) ? `/${item.path}` : item.path,
    }));
  }

  const items: SideNavigationItem[] = useMemo(normalizePath, []);

  const {
    navigationData: { currentPath },
  } = useNavigation();

  const treeViewRef = useRef<TreeViewRef<SideNavigationItem>>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const getWrapperRef = useCallback(
    (element: HTMLDivElement | null) => {
      const prevElement = wrapperRef.current;
      if (prevElement) {
        events.off(prevElement, 'dxclick');
      }

      wrapperRef.current = element;
      if (element) {
        events.on(element, 'dxclick', (e: React.PointerEvent) => {
          openMenu(e);
        });
      }
    },
    [openMenu]
  );

  useEffect(() => {
    const treeView = treeViewRef.current && treeViewRef.current.instance();
    if (!treeView) {
      return;
    }

    if (currentPath !== undefined) {
      treeView.selectItem(currentPath);
      // The group of the current page is expanded, not the page item: the item has no children,
      // and an expanded item gets an empty list of them, which makes it 1px taller.
      const group = findNode(treeView.getNodes(), currentPath)?.parent;
      if (group?.itemData) {
        treeView.expandItem(group.itemData);
      }
    }

    if (compactMode) {
      treeView.collapseAll();
    }
  }, [currentPath, compactMode]);

  return (
    <div
      className='dx-swatch-additional side-navigation-menu'
      ref={getWrapperRef}
    >
      {children}
      <div className='menu-container theme-dependent'>
        <TreeView<SideNavigationItem>
          ref={treeViewRef}
          items={items}
          keyExpr='path'
          selectionMode='single'
          focusStateEnabled={false}
          expandEvent='click'
          onItemClick={selectedItemChanged}
          onContentReady={onMenuReady}
          width='100%'
        />
      </div>
      <AppFooter>
        Copyright © {new Date().getFullYear()} <br /> Developer Express Inc.
      </AppFooter>
    </div>
  );
};
