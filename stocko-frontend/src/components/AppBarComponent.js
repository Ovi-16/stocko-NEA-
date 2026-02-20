import {useTheme,styled,alpha} from '@mui/material/styles';
import {Box, IconButton,Menu,Toolbar,MenuItem,Typography, useMediaQuery,FormGroup,FormControlLabel,Switch} from "@mui/material";
import MuiAppBar from '@mui/material/AppBar';
import InputBase from '@mui/material/InputBase';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';

import {useState,useEffect} from 'react';
import {Colors} from "../styles/colors";
import { useAppState } from '../state/appState';
import { Autocomplete } from '@mui/material';
import { Link,useNavigate } from 'react-router-dom';
import { getCompanySymbols } from './Api';
const drawerWidth=240;


const MUAppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
  })(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
      marginLeft: drawerWidth,
      width: `calc(100% - ${drawerWidth}px)`,
      transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    }),
  }));
//defines the Search component
const Search = styled("div")(({ theme }) => ({
    position: "relative",
    borderRadius: theme.shape.searchbar.borderRadius,
    backgroundColor: alpha(Colors.white, 0.15),
    "&:hover": {
      backgroundColor: alpha(Colors.white, 0.25),
    },
    marginLeft: 0,
    width: "100%",
    display: 'none',
    [theme.breakpoints.up("sm")]: {
      display: 'block',
      marginLeft: theme.spacing(1),
      width: "auto",
    },
  }));
//defines the wrapping for the search icon
const SearchIconWrapper = styled("div")(({ theme }) => ({
    padding: theme.spacing(0, 2),
    height: "100%",
    position: "absolute",
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }));
//defines the searchInput base
const StyledSearchInputBase = styled(InputBase)(({ theme }) => ({
    color: "inherit",
    "& .MuiInputBase-input": {
      padding: theme.spacing(1, 1, 1, 0),
      
      paddingLeft: `calc(1em + ${theme.spacing(4)})`,
      transition: theme.transitions.create("width"),
      width: "100%",
      [theme.breakpoints.up("sm")]: {
        width: "18ch",
        "&:focus": {
          width: "24ch",
        },
      },
    },
  }));
//gets All company Symbols for the Search dropdown from backend 
var companies=await getCompanySymbols()
companies=companies.map((company)=>{return company.Symbol})


export default function AppBarComponent({switchColorMode}){
  const [inputValue, setInputValue] = useState('');
  const navigate = useNavigate();
  //function that defines what happens when user types something in the search bar it's stored in the input value variable
  const handleInputChange = (event,newInputValue) => {
    setInputValue(newInputValue);
  };
  //function that defines what happens when user presses enter key
  const handleKeyDown = async(event) => {
    if (event.key === 'Enter') {
      console.log('Enter key pressed. Input Value:', inputValue,companies);
      

      if (companies.includes(inputValue)){
        
        navigate(`/dashboard/:${inputValue}`);//they are naviagetes to Indivduval Company Page of their input so if they enter AAPL they are navigated to /dashboard/:AAPL
      }
    }
  };

    const {state,dispatch}=useAppState();
    
    const theme=useTheme();
    const matches=useMediaQuery(theme.breakpoints.down('sm'));
    const [anchorEl, setAnchorEl] = useState(null);
    const [themeModeSwitch,setThemeModeSwitch]=useState(false);
    
    
    useEffect(()=>{
      dispatch({type:'theme-switch'});
      switchColorMode(themeModeSwitch); 
      
    },[themeModeSwitch])
    //Below is the layout of the APP bar component
    return(
      <Box>
        <MUAppBar position="fixed" open={state.drawer}>
            <Toolbar>
                <IconButton color="inherit"size="large"edge="start" sx={{marginRight:5,...(state.drawer&&{display:"none"})}}onClick={()=>dispatch({type:'drawer'})}>
                  <MenuIcon/>
                </IconButton>
                <Typography variant="h6" sx={{fontFamily:"'Inconsolata',sans-serif",flexGrow:1,display:{xs:'none',sm:'block'}}}>
                    Stocko Dashboard
                </Typography>
                <Search>
                    <SearchIconWrapper>
                      <IconButton component={Link} to={`/dashboard`} >
                        <SearchIcon/>
                      </IconButton> 
                    </SearchIconWrapper>
                    {/* <StyledSearchInputBase/> */}
                
                    <Autocomplete
                      freeSolo
                      inputValue={inputValue}
                      onInputChange={handleInputChange}
                      options={companies}
                      renderInput={(params) => (
                        <StyledSearchInputBase
                          ref={params.InputProps.ref}
                          inputProps={params.inputProps}
                          placeholder="Search…"
                          
                          
                          onKeyDown={handleKeyDown}
                        />
                      )}
                    />
                </Search>
                
            </Toolbar>
        </MUAppBar>
        <Menu id="settings-menu" anchorEl={anchorEl} open={!!anchorEl} onClose={()=>{setAnchorEl(null)}} >
            <MenuItem>
                <FormGroup>
                    <FormControlLabel control={<Switch checked={themeModeSwitch}onClick={()=>setThemeModeSwitch(s=>!s)}/>}label={state.theme==="light"?"Dark":"Light"}/>
                </FormGroup>
            </MenuItem>
        </Menu>
      </Box>
    );
}