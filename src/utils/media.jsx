// src/utils/media.jsx
import React from "react";

export const renderMedia = (mediaStr, style = {}) => {
  if (!mediaStr) return null;
  
  // If it's an SVG data-url, extract and decode it to inject as HTML
  if (mediaStr.startsWith("data:image/svg+xml;utf8,") || mediaStr.startsWith("data:image/svg+xml,")) {
    const raw = mediaStr
      .replace(/^data:image\/svg\+xml;utf8,/, "")
      .replace(/^data:image\/svg\+xml,/, "");
    try {
      const decoded = decodeURIComponent(raw);
      return <div dangerouslySetInnerHTML={{ __html: decoded }} style={style} className="svg-media-wrapper" />;
    } catch (e) {
      return <div dangerouslySetInnerHTML={{ __html: raw }} style={style} className="svg-media-wrapper" />;
    }
  }
  
  // If it's a raw SVG markup string
  if (mediaStr.startsWith("<svg")) {
    return <div dangerouslySetInnerHTML={{ __html: mediaStr }} style={style} className="svg-media-wrapper" />;
  }
  
  // Ordinary images (HTTP URLs or base64 streams)
  return <img src={mediaStr} alt="" style={style} />;
};
export default renderMedia;
