import React, { useState, useCallback } from 'react';
import { generateSocialContent } from './services/gemini';
import { fileToBase64 } from './utils/file';
import type { ApiResponseItem } from './types';
import { LoaderIcon, RegenerateIcon } from './components/Icons';
import { ResultDisplay } from './components/ResultDisplay';


const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [userContext, setUserContext] = useState<string>('');
  const [vibe, setVibe] = useState<string>('Default');
  const [generatedContent, setGeneratedContent] = useState<ApiResponseItem[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const vibes = ['Default', 'Witty', 'Sarcastic', 'Inspirational', 'Formal', 'Emotional', 'Humorous', 'Edgy', 'Minimalist'];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setGeneratedContent(null);
      setError(null);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    // Don't clear generated content on regenerate, just replace it after fetch
    if (!generatedContent) {
      setGeneratedContent(null);
    }

    try {
      const base64Image = await fileToBase64(imageFile);
      const mimeType = imageFile.type;
      const result = await generateSocialContent(base64Image, mimeType, userContext, vibe);
      setGeneratedContent(result);

    } catch (err) {
      console.error(err);
      setError('Failed to generate content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, userContext, vibe, generatedContent]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-inter">
      <main className="w-full max-w-2xl mx-auto flex flex-col items-center gap-8 ">
        <header className="text-center">
         <h1 className="flex items-center mt-16 justify-center gap-2 text-4xl sm:text-5xl font-bold tracking-tight text-white font-poppins mb-2 ">
            <img
              src="/instagram.svg"
              alt="CaptionCrafter Logo"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
            />
            CaptionCrafter
          </h1>
          <p className="text-white/80 text-lg">Your Insta Caption Genie ✨</p>
          <p className="text-white/60">Turn your moments into magic with AI ✨📸</p>
        </header>

        <div className="w-full flex flex-col items-center gap-6 p-6 bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl shadow-2xl">
          {/* Image Upload */}
          <div 
            className="w-full flex flex-col justify-center items-center p-8 border-2 border-white/30 border-dashed rounded-2xl cursor-pointer hover:border-pink-400 hover:bg-white/10 transition-all duration-300 group"
            onClick={() => document.getElementById('image-upload')?.click()}
          >
            <input id="image-upload" name="image-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="max-h-32 rounded-lg object-contain shadow-2xl shadow-black/50" />
            ) : (
              <div className="text-center py-4">
                <p className="mt-2 text-lg text-white/80">
                  Drop your vibe here 📸 or <span className="font-semibold text-pink-300">click to upload</span> ✨
                </p>
                <div className="mt-4 text-4xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:-translate-y-2">
                    <span className="inline-block transform group-hover:rotate-[-10deg] transition-transform">💃</span>
                    <span className="inline-block transform group-hover:rotate-[5deg] transition-transform delay-75">🎶</span>
                    <span className="inline-block transform group-hover:rotate-[10deg] transition-transform delay-150">☀️</span>
                    <span className="inline-block transform group-hover:rotate-[-5deg] transition-transform delay-200">🎧</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Inputs */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl">🎭</span>
                <select
                  id="vibe-select"
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/50 focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition appearance-none"
                >
                  {vibes.map(v => <option key={v} value={v} className="bg-[#8A2BE2]">{v}</option>)}
                </select>
            </div>
            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl">💬</span>
                 <input
                  id="user-context"
                  className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/50 focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition"
                  placeholder="Add context (optional)"
                  value={userContext}
                  onChange={(e) => setUserContext(e.target.value)}
                />
            </div>
          </div>


          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading || !imageFile}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white font-bold text-lg py-4 px-4 rounded-xl hover:shadow-lg hover:shadow-orange-500/50 hover:scale-105 disabled:opacity-80 disabled:cursor-not-allowed transition-all duration-300 transform active:scale-95"
          >
            {isLoading ? (
              <>
                <LoaderIcon className="animate-spin h-6 w-6" />
                {generatedContent ? 'Regenerating...' : 'Generating...'}
              </>
            ) : generatedContent ? (
              <>
                <RegenerateIcon className="h-6 w-6" />
                Regenerate
              </>
            ) : (
              "✨ Generate My Caption 🎶🔥"
            )}
          </button>
        </div>
        
        {/* Output Section */}
        <div className="w-full">
            {isLoading && !generatedContent && (
                <div className="text-center text-white/80 bg-white/5 p-8 rounded-2xl">
                    <LoaderIcon className="animate-spin h-8 w-8 mx-auto mb-3" />
                    <p className="font-medium">Unleashing creativity...</p>
                    <p className="text-sm text-white/60">This might take a moment.</p>
                </div>
            )}
            {error && (
                <div className="text-center text-red-300 bg-red-900/50 p-4 rounded-lg">
                   <p className="font-semibold">An Error Occurred</p>
                   <p className="text-sm">{error}</p>
                </div>
            )}
            {generatedContent && !error && (
                 <ResultDisplay content={generatedContent} />
            )}
        </div>

        <footer className="text-center mt-4 text-white/50 text-sm">
            <p>Powered by Google Gemini</p>
        </footer>
      </main>
    </div>
  );
};

export default App;