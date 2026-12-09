import {createSlice} from '@reduxjs/toolkit';
const categorySlice = createSlice({
    initialState : [],
    name:'CateList',
    reducers:{
        loadCate: (state, action) => {
            return action.payload;
        }
    }
});
export const {loadCate} = categorySlice.actions;
export default categorySlice.reducer;