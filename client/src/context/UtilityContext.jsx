import { useContext, createContext, useState } from "react";
const UtilityContext = createContext(null);
export const UtilityProvider = ({ children }) => {
  const [isChatOpend, setChatOpened] = useState(false);

  return (
    <UtilityContext.Provider
      value={{ isChatOpend, onSetChatOpened: setChatOpened }}
    >
      {children}
    </UtilityContext.Provider>
  );
};
export const useUtility = () => {
  return useContext(UtilityContext);
};
