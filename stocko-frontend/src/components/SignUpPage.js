import * as React from 'react';
//import necessary material UI components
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
import { createTheme, ThemeProvider } from '@mui/material/styles';//get theme for styling
import { signup ,ReTrainRecommendationModel} from './Api';//need signup method to make API call to back-end to create new user record and get and access and refresh token for user
import AuthApi from '../utils/AuthApi';
import {Alert} from '@mui/material';
function Copyright(props) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright © '}
      <Link color="inherit" href="https://mui.com/">
        Your Website
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}

// the signup page makes use of a material UI template however has some other tweaks to it that I have added

const defaultTheme = createTheme();

export default function SignUpPage() {
  const [email, setEmail] = React.useState();
  const [password, setPassword] = React.useState();
  const [firstName, setfirstName] = React.useState();
  const [lastName, setlastName] = React.useState();
  const [error,setError]=React.useState();
  const [errorMessage,setErrorMessage]=React.useState();
  const authApi=React.useContext(AuthApi);
  //this following function is called when data is typed into any 
  // of the fields and it will set the corresponding state variabels with their values
  const handleOnChange = (event) => {
    if (event.target.name === 'email') {
      setEmail(event.target.value);
    }else if (event.target.name === 'password'){
      setPassword(event.target.value);
    }else if (event.target.name === 'Name'){
      setfirstName(event.target.value);
    }
  };
      //this function is called when the user presses the signup button which will first make sure the user has entered a valid email address in teh field by using regex
      // and it will then make an API request to the server with the email and password and name in the body 
    //which then will return auth:true if no other user exists with those credentials and access and refresh token which it then saves in local storage for later use
    //in the event of an auth:false reply it will set the additional error message in the response in the error message state variable and this then is displyed on the page as an alert

  const handleSignUp = async(e) => {
    e.preventDefault();
    //pervent page from reloading
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (emailRegex.test(email)){
      const res =await signup({email,password,name:firstName});
      if (res.data.auth){
        authApi.setAuth(true);
        localStorage.setItem('accessToken', res.data.accessToken);
        ReTrainRecommendationModel()//need to re-train the Graph neural network ML model when a new user has been added
        //navigate('/dashboard');
      
      }else{
        setError(true); 
        setErrorMessage(res.data.message);
      }
    }else{
      setError(true); 
      setErrorMessage("email Address field is not valid");
    }
    
    
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    console.log({
      email: data.get('email'),
      password: data.get('password'),
    });
  };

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
            Sign up
          </Typography>
          <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <Grid container spacing={2}>
              
              <Grid item xs={12}>
                <TextField
                  autoComplete="given-name"
                  name="Name"
                  required
                  fullWidth
                  id="firstName"
                  label="Name"
                  autoFocus
                  onChange= {handleOnChange}
                />
              </Grid>
              {/* <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="lastName"
                  label="Last Name"
                  name="lastName"
                  autoComplete="family-name"
                />
              </Grid>   */}
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  onChange= {handleOnChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type="password"
                  id="password"
                  autoComplete="new-password"
                  onChange= {handleOnChange}
                />
              </Grid>
              
            </Grid>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              onClick={handleSignUp}
            >
              Sign Up
            </Button>
            <Grid container justifyContent="flex-end">
              <Grid item>
                <Link href="/signin" variant="body2">
                  Already have an account? Sign in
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
        {/* <Copyright sx={{ mt: 5 }} /> */}
      </Container>
    </ThemeProvider>
  );
}