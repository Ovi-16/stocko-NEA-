import * as React from 'react';
//import necessary material UI components
import {Alert} from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import AuthApi from '../utils/AuthApi.js';
import { useNavigate } from 'react-router-dom';//this method needed to re-direct users to /dashboard once they have successfully logged in
import { signin} from './Api.js';//need the signin method to make api request to server to get accesstoken and refresh token and to find out if the user is authorised

// the signin page makes use of a material UI template however has some other tweaks to it that I have added



export default function SignInPage() {
    const navigate = useNavigate();
    const [email, setEmail] = React.useState();
    const [password, setPassword] = React.useState();
    const [error,setError]=React.useState();
    const [errorMessage,setErrorMessage]=React.useState();
    const defaultTheme = createTheme();
    const authApi = React.useContext(AuthApi);
    //this following function is called when data is typed into any 
    // of the fields and it will set the corresponding state variabels with their values
    const handleOnChange = (event) => {
      if (event.target.id === 'email') {
        setEmail(event.target.value)
      }else{
        setPassword(event.target.value);
      }
    };
    //this function is called when the user presses the signin button and it will make an API request to the server with the eamil and password in the body 
    //which then will return auth:true if they are authorized and access and refresh token which it then saves in local storage for later use
    //in the event of an auth:false reply it will set the additional error message in the response in the error message state variable and this then is displyed on the page as an alert
    const handleSignIn = async(e) => {
        
        e.preventDefault();
        //pervent page from reloading
        const res =await signin({email,password});
        if (res.data.auth){
          console.log('hi');
          authApi.setAuth(true);
          localStorage.setItem('accessToken', res.data.accessToken);
         
          navigate('/dashboard');
        }
        else{
          setError(true); 
          setErrorMessage(res.data.message);
        }
        // authApi.setAuth(true);
    };
    const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    console.log({
        email: data.get('email'),
        password: data.get('password'),
    });
  };
//below is the actual page layout of the signin page 
  return (
    <ThemeProvider theme={defaultTheme}>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <Box
          sx={{
            marginTop: 8,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
            <LockOutlinedIcon />
          </Avatar>
          <Typography component="h1" variant="h5">
            Sign in
          </Typography>
          {/* noValidate sx={{ mt: 1 }} after handlesubmit*/}
           <Box component="form" onSubmit={handleSubmit}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              onChange= {handleOnChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              onChange={handleOnChange}
            />
            {/* <FormControlLabel
              control={<Checkbox value="remember" color="primary" />}
              label="Remember me"
            /> */}
            <Button
            //   type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              onClick={handleSignIn}
            >
              Sign In
            </Button>
            <Grid container>
              
              <Grid item>
                <Link href="/signup" variant="body2">
                  {"Don't have an account? Sign Up"}
                </Link>
              </Grid>
            </Grid>
            {error && (
            <Alert severity="error" onClose={() => setError(false)}>
              {errorMessage}
            </Alert>
          )}
          </Box>
        </Box>
        
      </Container>
    </ThemeProvider>
  );
}