process.env.FACTIFY_BACKEND_REQUIREMENTS ||= 'requirements.lstm.txt';
process.env.FACTIFY_BACKEND_VENV ||= 'venv-lstm';

await import('./dev.mjs');
