import React, { useState, useEffect, useRef } from 'react';
import type { ApiResponseItem, Caption, Hashtags, SongSuggestion } from '../types';
import { ExternalLinkIcon, PlayIcon, PauseIcon, LoaderIcon, XIcon, CopyIcon, CheckIcon } from './Icons';

interface ResultDisplayProps {
  content: ApiResponseItem[];
}

const SongPlayer: React.FC<{ song: SongSuggestion }> = ({ song }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const fetchPreview = async () => {
      setIsLoading(true);
      setPreviewUrl(null);
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      try {
        const searchTerm = encodeURIComponent(`${song.title} ${song.artist}`);
        const response = await fetch(`https://itunes.apple.com/search?term=${searchTerm}&entity=song&limit=5`);
        const data = await response.json();
        
        const bestMatch = data.results?.find((result: any) => 
            result.trackName.toLowerCase().includes(song.title.toLowerCase()) &&
            result.artistName.toLowerCase().includes(song.artist.toLowerCase())
        );

        if (bestMatch && bestMatch.previewUrl) {
          setPreviewUrl(bestMatch.previewUrl);
        }
      } catch (error) {
        console.error("Failed to fetch song preview:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreview();
  }, [song.title, song.artist]);

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };
  
  const handleAudioState = () => {
      if (audioRef.current) {
          setIsPlaying(!audioRef.current.paused);
      }
  }

  return (
     <div className="flex justify-between items-center bg-black/20 p-4 rounded-xl">
        <div>
            <p className="text-white font-medium">{song.title}</p>
            <p className="text-white/70 text-sm">{song.artist}</p>
        </div>
        <div className="flex items-center gap-2">
            {isLoading && <LoaderIcon className="w-5 h-5 text-slate-400 animate-spin" />}
            
            {!isLoading && previewUrl && (
                <>
                    <audio 
                      ref={audioRef} 
                      src={previewUrl} 
                      onPlay={handleAudioState} 
                      onPause={handleAudioState} 
                      onEnded={handleAudioState} 
                      preload="auto">
                    </audio>
                    <button onClick={togglePlayPause} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                        {isPlaying 
                            ? <PauseIcon className="w-5 h-5 text-white" /> 
                            : <PlayIcon className="w-5 h-5 text-white" />
                        }
                    </button>
                </>
            )}
            
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(song.title + ' ' + song.artist)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
              title="Listen to the full song on YouTube"
            >
              <ExternalLinkIcon className="w-5 h-5" />
            </a>
        </div>
    </div>
  )
}


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ content }) => {
  const captionData = content.find((item): item is Caption => item.type === 'caption');
  const song = content.find((item): item is SongSuggestion => item.type === 'song_suggestion');
  const hashtagsData = content.find((item): item is Hashtags => item.type === 'hashtags');

  const [caption, setCaption] = useState(captionData?.content || '');
  const [hashtags, setHashtags] = useState(hashtagsData?.content || []);
  const [newHashtag, setNewHashtag] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setCaption(captionData?.content || '');
    setHashtags(hashtagsData?.content || []);
  }, [captionData, hashtagsData]);

  
  const handleRemoveHashtag = (indexToRemove: number) => {
    setHashtags(hashtags.filter((_, index) => index !== indexToRemove));
  };

  const handleAddHashtag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newHashtag.trim()) {
      e.preventDefault();
      const newTag = newHashtag.trim().replace(/#/g, '');
      if (newTag && !hashtags.includes(newTag)) {
        setHashtags([...hashtags, newTag]);
      }
      setNewHashtag('');
    }
  };
  
  const handleCopy = () => {
    const hashtagString = hashtags.map(tag => `#${tag}`).join(' ');
    const textToCopy = `${caption}\n\n${hashtagString}`;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  const neonGlow = { textShadow: '0 0 8px rgba(255, 255, 255, 0.5), 0 0 12px rgba(255, 117, 140, 0.7)' };

  return (
    <div className="w-full animate-fade-in-up bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-3xl flex flex-col gap-6 shadow-2xl">
      
      {/* Caption Section */}
      {captionData && (
        <div>
          <h3 style={neonGlow} className="text-xl font-bold text-white mb-3">✨ Caption</h3>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={5}
            className="w-full bg-black/20 border border-white/20 rounded-xl p-3 text-white/90 placeholder-white/50 focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition resize-none leading-relaxed"
          />
        </div>
      )}

      {/* Song Section */}
      {song && (
          <div>
            <h3 style={neonGlow} className="text-xl font-bold text-white mb-3">🎵 Song Suggestion</h3>
            <SongPlayer song={song} />
          </div>
      )}

      {/* Hashtags Section */}
      {hashtagsData && (
        <div>
            <h3 style={neonGlow} className="text-xl font-bold text-white mb-3">🔥 Hashtags</h3>
            <div className="flex flex-wrap gap-2 items-center p-3 bg-black/20 rounded-xl">
                {hashtags.map((tag, index) => (
                <span key={index} className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium rounded-full bg-gradient-to-r from-pink-500/50 to-orange-400/50 text-white">
                    #{tag}
                    <button onClick={() => handleRemoveHashtag(index)} className="hover:text-pink-300 transition-colors" aria-label={`Remove ${tag} hashtag`}>
                        <XIcon className="w-4 h-4" />
                    </button>
                </span>
                ))}
                <input 
                    type="text"
                    value={newHashtag}
                    onChange={(e) => setNewHashtag(e.target.value)}
                    onKeyDown={handleAddHashtag}
                    placeholder="Add tag..."
                    className="bg-transparent outline-none ring-1 ring-white/20 focus:ring-pink-400 rounded-full px-3 py-1 text-sm w-28 transition"
                />
            </div>
        </div>
      )}

      {/* Copy Button */}
       <button
        onClick={handleCopy}
        className={`w-full flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-xl transition-all duration-300 transform active:scale-95 ${
          isCopied
            ? 'bg-green-500 text-white'
            : 'bg-white/20 hover:bg-white/30 text-white'
        }`}
      >
        {isCopied ? (
          <>
            <CheckIcon className="w-5 h-5" /> Copied!
          </>
        ) : (
          <>
            <CopyIcon className="w-5 h-5" /> Copy All
          </>
        )}
      </button>
    </div>
  );
};

const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in-up { 
    0% { opacity: 0; transform: translateY(20px); } 
    100% { opacity: 1; transform: translateY(0); } 
  }
  .animate-fade-in-up { 
    animation: fade-in-up 0.6s ease-out forwards; 
  }
`;
document.head.appendChild(style);