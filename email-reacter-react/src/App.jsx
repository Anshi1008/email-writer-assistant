// import { useState } from 'react';
// import './App.css';
// import axios from 'axios'; 

// // ✅ IMPORT MUI COMPONENTS
// import { Container, Box, TextField, Typography, FormControl, InputLabel, Select, MenuItem, Button, CircularProgress } from '@mui/material';

// function App() {
//   const [emailContent, setEmailContent] = useState('');
//   const [tone, setTone] = useState('');
//   const [generatedReply, setGeneratedReply] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   const handleSubmit = async () => {
//     setLoading(true);
//     setError('');
//     try{
//       const response=await axios.post("http://localhost:8081/api/email/generate",{
//              emailContent,tone
//       });
//       setGeneratedReply(typeof response.data === 'string'?response.data : JSON.stringify(response.data)); 

//     }catch(error){
//       setError('Failed to generate email reply');
//       console.error(error);
//     }
//     finally{
//       setLoading(false);
//     }
//   };

//   return (
//     <Container maxWidth="md" sx={{ py: 4 }}>
//       <Typography variant="h3" align="center" component="h1" gutterBottom>
//         Email Reply Generator
//       </Typography>

//       <Box sx={{ mx: 3 }}>
//         <TextField
//           label="Original Email Content"
//           multiline
//           rows={6}
//           fullWidth
//           value={emailContent}
//           onChange={(e) => setEmailContent(e.target.value)}
//           sx={{ mb: 3 }}
//           margin="normal"
//           variant="outlined"
//         />
//       <FormControl fullWidth sx={{ mb: 2}}> 
//         <InputLabel>Tone(Optional)</InputLabel>
//         <Select
//         value={tone || ''}
//         onChange={(e) => setTone(e.target.value)}>  
//         <MenuItem value="">None</MenuItem>
//         <MenuItem value="Formal">Formal</MenuItem>
//         <MenuItem value="Informal">Casual</MenuItem>
//         <MenuItem value="Friendly">Friendly</MenuItem>
//         <MenuItem value="Professional">Professional</MenuItem>
//         </Select>

//       </FormControl>

//       <Button
//         variant="contained"
//         onClick={handleSubmit}
//         disabled ={!emailContent || loading}
//         fullWidth>
//         {loading ? <CircularProgress size={24} /> : 'Generate Reply'}
//       </Button>
//       </Box>
// {error && (
//         <Typography color="error" align="center" sx={{ mb: 2 }}>
//           {error}
//         </Typography>
//       )}

//       {generatedReply && (
//         <Box sx={{ mt: 4, p: 3, border: '1px solid #ccc', borderRadius: 2, backgroundColor: '#f9f9f9' }}>
//           <Typography variant="h6" gutterBottom>
//             Generated Reply:
//           </Typography>
//           <TextField
//             fullWidth
//             multiline
//             rows={6}
//             variant='outlined'
//             value={generatedReply || ''}
//             inputProps={{readOnly :true}} />

//             <Button 
//             variant='outlined'
//             sx={{mt:2}}
//             onClick={() => navigator.clipboard.writeText(generatedReply)}
//             >
//               Copy to ClipBoard
//             </Button>
//         </Box>
//       )}

//     </Container>
//   );
// }

// export default App;
import { useState } from 'react';
import './App.css';
import axios from 'axios';

// MUI
import {
  Container,
  Box,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
} from '@mui/material';

function App() {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('');
  const [mode, setMode] = useState('reply'); // reply | summary | draft
  const [generatedText, setGeneratedText] = useState('');
  const [loading, setLoading] = useState(false);

  // const handleGenerate = async () => {
  //   if (!emailContent.trim()) return;

  //   setLoading(true);
  //   setGeneratedText('');

  //   try {
  //     const res = await axios.post('http://localhost:8081/api/email/generate', {
  //       emailContent,
  //       tone,
  //       mode,
  //     });

  //     setGeneratedText(res.data.text); // assuming backend returns { "text": "..." }
  //   } catch (error) {
  //     console.error(error);
  //     setGeneratedText('Something went wrong. Please try again.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleGenerate = async () => {
  if (!emailContent.trim()) return;

  setLoading(true);
  setGeneratedText('');

  try {
    const res = await axios.post('http://localhost:8081/api/email/generate', {
      emailContent,
      tone,
      mode,
    });

    // backend returns plain String
    setGeneratedText(res.data);
  } catch (error) {
    console.error(error);
    setGeneratedText('Something went wrong. Please try again.');
  } finally {
    setLoading(false);
  }
};


  const buttonLabel =
    mode === 'reply'
      ? 'GENERATE REPLY'
      : mode === 'summary'
      ? 'GENERATE SUMMARY'
      : 'GENERATE DRAFT';

  return (
    <Container maxWidth="md" sx={{ mt: 6 }}>
      <Typography variant="h3" align="center" gutterBottom>
        Email Reply Generator
      </Typography>

      <Box sx={{ mt: 4 }}>
        {/* Original email */}
        <TextField
          label="Original Email Content"
          multiline
          rows={10}
          fullWidth
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
        />

        {/* Mode selector */}
        <FormControl fullWidth sx={{ mt: 3 }}>
          <InputLabel id="mode-label">Action</InputLabel>
          <Select
            labelId="mode-label"
            label="Action"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <MenuItem value="reply">Generate Reply</MenuItem>
            <MenuItem value="summary">Summarize Email</MenuItem>
            <MenuItem value="draft">Write New Draft</MenuItem>
          </Select>
        </FormControl>

        {/* Tone selector (optional, especially useful for reply & draft) */}
        <FormControl fullWidth sx={{ mt: 2 }}>
          <InputLabel id="tone-label">Tone (Optional)</InputLabel>
          <Select
            labelId="tone-label"
            label="Tone (Optional)"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          >
            <MenuItem value="">Default (polite & professional)</MenuItem>
            <MenuItem value="formal">Formal</MenuItem>
            <MenuItem value="casual">Casual</MenuItem>
            <MenuItem value="concise">Concise</MenuItem>
            <MenuItem value="friendly">Friendly</MenuItem>
          </Select>
        </FormControl>

        {/* Button */}
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Button
            variant="contained"
            disabled={!emailContent.trim() || loading}
            onClick={handleGenerate}
            fullWidth
          >
            {loading ? <CircularProgress size={24} /> : buttonLabel}
          </Button>
        </Box>

        {/* Result */}
        {generatedText && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Output
            </Typography>
            <Box
              sx={{
                p: 2,
                border: '1px solid #ddd',
                borderRadius: 1,
                whiteSpace: 'pre-wrap',
              }}
            >
              {generatedText}
            </Box>
          </Box>
        )}
      </Box>
    </Container>
  );
}

export default App;
