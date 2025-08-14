import { useState, useCallback, useEffect } from "react";
import Player from "../components/Video";
import { useParams, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getTrendingVideos, searchVideos } from "../api/YouTubeApi";
import { Container, Alert } from "@mui/material";
import Skeleton from "react-loading-skeleton";
import { useSearch } from "../context/SearchContext";

interface VideoData {
  id: string;
  title: string;
  thumbnail?: string;
  channelTitle?: string;
  duration?: string;
  publishedTime?: string;
  viewCount?: string;
}

const VideoPlayer = () => {
  const { query } = useSearch();
  const { id } = useParams();
  const location = useLocation();
  const stateVideo = location.state?.video;
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(
    stateVideo
  );

  const trendingVideos = useQuery({
    queryKey: ["trendingVideos"],
    queryFn: () => getTrendingVideos(),
    enabled: !query,
    staleTime: 60 * 1000,
  });

  const searchQuery = useQuery({
    queryKey: ["searchVideos", query],
    queryFn: () => searchVideos(query),
    enabled: !!query,
    staleTime: 60 * 1000,
  });

  const videoList = query ? searchQuery.data : trendingVideos.data;
  const pendingVideoList = query
    ? searchQuery.isLoading
    : trendingVideos.isLoading;

  const [currentVideoIndex, setCurrentVideoIndex] = useState(() => {
    if (videoList && id) {
      return videoList.findIndex((video) => video.id === id);
    }
    return 0;
  });

  useEffect(() => {
    if (id && videoList) {
      const videoFromList = videoList.find((video) => video.id === id);
      if (videoFromList) {
        setSelectedVideo(videoFromList as VideoData);
        setCurrentVideoIndex(videoList.findIndex((video) => video.id === id));
      }
    }
  }, [id, videoList]);

  const handleNextVideo = useCallback(() => {
    if (videoList && currentVideoIndex < videoList.length - 1) {
      const nextVideo = videoList[currentVideoIndex + 1];
      if (nextVideo?.id) {
        setSelectedVideo(nextVideo as VideoData);
        setCurrentVideoIndex((prev) => prev + 1);
      }
    }
  }, [currentVideoIndex, videoList]);

  const handlePreviousVideo = useCallback(() => {
    if (videoList && currentVideoIndex > 0) {
      const prevVideo = videoList[currentVideoIndex - 1];
      if (prevVideo?.id) {
        setSelectedVideo(prevVideo as VideoData);
        setCurrentVideoIndex((prev) => prev - 1);
      }
    }
  }, [currentVideoIndex, videoList]);

  const handleVideoSelect = useCallback(
    (video: VideoData) => {
      if (video.id && videoList) {
        setSelectedVideo(video);
        const newIndex = videoList.findIndex((v) => v.id === video.id);
        setCurrentVideoIndex(newIndex);
      }
    },
    [videoList]
  );

  if (videoList && videoList.length === 0) {
    return (
      <Container className="py-8 h-40 flex items-center justify-center">
        <Alert severity="info">
          <p className="text-4xl">No videos available at the moment.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="">
      <div className="grid grid-cols-1 lg:grid-cols-3 min-h-screen overflow-hidden px-auto pb-20">
        <div className="lg:col-span-2 p-4 min-h-full">
          <div className="bg-white rounded-xl shadow-lg border border-gray-800 overflow-hidden w-full">
            <Player
              videoId={selectedVideo?.id || ""}
              title={selectedVideo?.title || ""}
              onNextVideo={handleNextVideo}
              onPreviousVideo={handlePreviousVideo}
              hasNext={videoList && currentVideoIndex < videoList.length - 1}
              hasPrevious={currentVideoIndex > 0}
              controls
            />
          </div>
        </div>

        <div className="lg:col-span-1 p-4">
          <div className="rounded-xl shadow-lg overflow-hidden bg-gray-950 text-white">
            <h2 className="text-xl font-semibold p-4 border-b text-red-200 items-center flex justify-center">
              <span className="text-red-700">U</span>-Tube Video Player
            </h2>
            <div className="overflow-y-auto max-h-[calc(100vh-100px)]">
              {pendingVideoList
                ? Array(4)
                    .fill(0)
                    .map((_, index) => (
                      <div key={index} className="flex p-3">
                        <div className="w-32 h-20 bg-gray-300 flex-shrink-0 relative rounded overflow-hidden">
                          <Skeleton height={80} width={128} />
                          <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 rounded">
                            <Skeleton height={14} width={30} />
                          </div>
                        </div>
                        <div className="ml-3 flex-grow">
                          <Skeleton height={16} width={150} />
                          <Skeleton
                            height={12}
                            width={100}
                            style={{ marginTop: 4 }}
                          />
                          <Skeleton
                            height={12}
                            width={120}
                            style={{ marginTop: 4 }}
                          />
                        </div>
                      </div>
                    ))
                : videoList
                ? videoList.map((video) => (
                    <div
                      key={video.id}
                      className={`flex p-3 cursor-pointer hover:bg-gray-800 transition-all duration-500 ${
                        selectedVideo?.id === video.id ? "bg-gray-800" : ""
                      }`}
                      onClick={() => handleVideoSelect(video as VideoData)}
                    >
                      <div className="w-32 h-20 bg-gray-300 flex-shrink-0 relative rounded overflow-hidden">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 rounded">
                          {video.duration}
                        </div>
                      </div>
                      <div className="ml-3 flex-grow">
                        <h3 className="font-medium text-sm text-white line-clamp-2 text-wrap">
                          {video.title}
                        </h3>
                        <p className="text-xs text-gray-200 font-mono mt-1 text-wrap line-clamp-1">
                          {video.channelTitle}
                        </p>
                        <p className="text-xs text-gray-300 font-semibold">
                          {video.publishedTime} • {video.viewCount}
                        </p>
                      </div>
                    </div>
                  ))
                : null}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default VideoPlayer;
