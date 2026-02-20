import {Colors} from "./colors";

export const palette={
    primary:{
        main:Colors.primary,
        dark:Colors.primary_dark
    },
    secondary:{
        main:Colors.secondary,
        dark:Colors.secondary_dark
    }
}
const appTheme={
    components:{
        MuiAppBar:{
            styleOverrides:{
                boxShadow:'none'
            }
        }
    },
    shape:{
        searchbar:{
            borderRadius:50

        }
    }
}
export default appTheme