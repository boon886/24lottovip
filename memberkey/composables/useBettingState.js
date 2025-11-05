import { reactive, toRefs } from 'vue';

// The global store for all betting tab states
const allTabsState = reactive({});

// Function to create a fresh state object for a new tab
const createNewState = () => ({
    selectedMainTab: 'quick',
    selectedQuickBetType: '2tua',
    selectedNumbers: [],
    manualNumber: '',
    topAmount: null,
    bottomAmount: null,
    selected3Numbers: [],
    manual3Number: '',
    straight3Amount: null,
    tod3Amount: null,
    selected6FlipNumbers: [],
    manual6FlipNumber: '',
    flip6Amount: null,
    // 19 Door/Run variables
    selected19DoorNumbers: [],
    manual19DoorNumber: '',
    door19Type: 'door19',
    door19TopAmount: null,
    door19BottomAmount: null,
    // 3 Down variables
    selected3DownNumbers: [],
    manual3DownNumber: '',
    down3Amount: null,
    currentBills: [],
    betNote: '',
    tableNumbers: [],
    tableInputNumber: '',
    tableTopAmount: null,
    tableBottomAmount: null,
    tableTodAmount: null,
    runningNumbers: [],
    runInputNumber: '',
    runTopAmount: null,
    runBottomAmount: null,
});

export const useBettingState = () => {
    const getTabState = (tabId) => {
        if (!allTabsState[tabId]) {
            //console.log(`✨ Creating new state for tab ${tabId}`);
            allTabsState[tabId] = createNewState();
        } else {
            console.log(`🔄 Reusing existing state for tab ${tabId}`);
        }
        // Return refs so they can be destructured in the component
        return toRefs(allTabsState[tabId]);
    };

    const removeTabState = (tabId) => {
        if (allTabsState[tabId]) {
            console.log(`🗑️ Removing state for closed tab ${tabId}`);
            delete allTabsState[tabId];
        }
    };

    return {
        getTabState,
        removeTabState,
    };
}; 