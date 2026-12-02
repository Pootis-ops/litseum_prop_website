import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type TextUpdater = (key: string, value: string) => Promise<void>;
export type LinkUpdater = (key: string, url: string) => Promise<void>;

type EditableContextValue = {
  updateText: TextUpdater;
  updateLink: LinkUpdater;
};

const EditableContext = createContext<EditableContextValue>({
  updateText: async () => {},
  updateLink: async () => {},
});

export function EditableProvider({
  updateText,
  updateLink,
  children,
}: EditableContextValue & { children: ReactNode }) {
  return (
    <EditableContext.Provider value={{ updateText, updateLink }}>
      {children}
    </EditableContext.Provider>
  );
}

export function useEditable() {
  return useContext(EditableContext);
}
