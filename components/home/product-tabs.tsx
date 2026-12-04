"use client";

import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import type { ReactNode } from "react";

export function ProductTabs({ tabs }: { tabs: { label: string; content: ReactNode }[] }) {
  return (
    <TabGroup>
      <TabList className="mb-6 flex gap-4 border-b border-neutral-200">
        {tabs.map((tab) => (
          <Tab
            key={tab.label}
            className="-mb-px border-b-2 border-transparent pb-2 text-sm data-selected:border-black data-selected:font-medium"
          >
            {tab.label}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {tabs.map((tab) => (
          <TabPanel key={tab.label}>{tab.content}</TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  );
}
