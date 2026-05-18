import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  diagnoseOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    openDiagnose: (state) => {
      state.diagnoseOpen = true;
    },
    closeDiagnose: (state) => {
      state.diagnoseOpen = false;
    },
  },
});

export const { openDiagnose, closeDiagnose } = uiSlice.actions;
export default uiSlice.reducer;
