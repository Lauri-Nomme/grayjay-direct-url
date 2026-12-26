// Grayjay source plugin: direct HTTP(S) media URLs.
//
// Matches links whose path ends in a common video/audio extension (optionally
// followed by a query string or fragment), and returns a playable source that
// points straight at the original URL. This plugin performs no network
// requests of its own; the Grayjay player fetches the returned media URL.
//
// Keep this source last in Grayjay's Sources list so dedicated platform
// plugins always get the first chance to resolve their own URLs.

const PLATFORM = "Direct URL";

const EXTENSION_TYPES = {
    // Video containers
    mp4:  { kind: "video", container: "video/mp4" },
    m4v:  { kind: "video", container: "video/mp4" },
    webm: { kind: "video", container: "video/webm" },
    mkv:  { kind: "video", container: "video/x-matroska" },
    mov:  { kind: "video", container: "video/quicktime" },
    ts:   { kind: "video", container: "video/mp2t" },
    m2ts: { kind: "video", container: "video/mp2t" },
    "3gp": { kind: "video", container: "video/3gpp" },
    ogv:  { kind: "video", container: "video/ogg" },
    mpg:  { kind: "video", container: "video/mpeg" },
    mpeg: { kind: "video", container: "video/mpeg" },
    avi:  { kind: "video", container: "video/x-msvideo" },
    flv:  { kind: "video", container: "video/x-flv" },
    wmv:  { kind: "video", container: "video/x-ms-wmv" },

    // Audio containers
    mp3:  { kind: "audio", container: "audio/mpeg" },
    m4a:  { kind: "audio", container: "audio/mp4" },
    aac:  { kind: "audio", container: "audio/aac" },
    flac: { kind: "audio", container: "audio/flac" },
    wav:  { kind: "audio", container: "audio/wav" },
    ogg:  { kind: "audio", container: "audio/ogg" },
    oga:  { kind: "audio", container: "audio/ogg" },
    opus: { kind: "audio", container: "audio/ogg" },
    weba: { kind: "audio", container: "audio/webm" },

    // Streaming manifests
    m3u8: { kind: "hls", container: "application/vnd.apple.mpegurl" },
    mpd:  { kind: "dash", container: "application/dash+xml" }
};

let pluginConfig = {};

function parseDirectMediaUrl(url) {
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) {
        return null;
    }
    // Only look at the path; ignore query parameters and fragments.
    const withoutFragment = url.split("#")[0];
    const pathOnly = withoutFragment.split("?")[0];
    const match = pathOnly.match(/\.([a-z0-9]+)$/i);
    if (!match) {
        return null;
    }
    const ext = match[1].toLowerCase();
    const info = EXTENSION_TYPES[ext];
    if (!info) {
        return null;
    }
    return {
        ext: ext,
        kind: info.kind,
        container: info.container
    };
}

function getDisplayName(url) {
    const pathOnly = url.split("#")[0].split("?")[0];
    const slash = pathOnly.lastIndexOf("/");
    const rawName = slash >= 0 ? pathOnly.substring(slash + 1) : pathOnly;
    if (!rawName) {
        return "Direct media";
    }
    try {
        return decodeURIComponent(rawName);
    } catch (e) {
        return rawName;
    }
}

function getOrigin(url) {
    const match = url.match(/^(https?:\/\/[^\/?#]+)/i);
    return match ? match[1] : url;
}

function getHost(url) {
    const match = url.match(/^https?:\/\/([^\/?#]+)/i);
    return match ? match[1] : "direct";
}

source.enable = function (conf, settings, saveStateStr) {
    pluginConfig = conf ?? {};
};

source.getHome = function () {
    return new ContentPager([], false, {});
};

source.search = function (query, type, order, filters, continuationToken) {
    return new ContentPager([], false, {});
};

source.getSearchCapabilities = function () {
    return new ResultCapabilities([], [], []);
};

source.isChannelUrl = function (url) {
    return false;
};

source.getChannel = function (url) {
    return null;
};

source.getChannelContents = function (url, type, order, filters, continuationToken) {
    return new ContentPager([], false, {});
};

source.isContentDetailsUrl = function (url) {
    return parseDirectMediaUrl(url) !== null;
};

source.getContentDetails = function (url) {
    const info = parseDirectMediaUrl(url);
    if (!info) {
        throw new ScriptException("Unsupported direct media URL: " + url);
    }

    const fileName = getDisplayName(url);
    const title = fileName.replace(/\.[^.]+$/, "") || fileName || "Direct media";
    const host = getHost(url);
    const origin = getOrigin(url);

    const author = new PlatformAuthorLink(
        new PlatformID(PLATFORM, host, pluginConfig.id),
        host,
        origin,
        null
    );

    let videoDescriptor;
    if (info.kind === "audio") {
        const audio = new AudioUrlSource({
            name: fileName,
            bitrate: 0,
            container: info.container,
            codec: "",
            duration: 0,
            url: url
        });
        videoDescriptor = new UnMuxVideoSourceDescriptor([], [audio]);
    } else if (info.kind === "hls") {
        const hls = new HLSSource({
            name: fileName,
            duration: 0,
            url: url,
            priority: false
        });
        videoDescriptor = new VideoSourceDescriptor([hls]);
    } else if (info.kind === "dash") {
        const dash = new DashSource({
            name: fileName,
            duration: 0,
            url: url
        });
        videoDescriptor = new VideoSourceDescriptor([dash]);
    } else {
        const video = new VideoUrlSource({
            width: 0,
            height: 0,
            container: info.container,
            codec: "",
            name: fileName,
            bitrate: 0,
            duration: 0,
            url: url
        });
        videoDescriptor = new VideoSourceDescriptor([video]);
    }

    return new PlatformVideoDetails({
        id: new PlatformID(PLATFORM, url, pluginConfig.id),
        name: title,
        thumbnails: new Thumbnails([]),
        author: author,
        datetime: 0,
        duration: -1,
        viewCount: -1,
        url: url,
        isLive: false,
        description: "Direct " + info.kind + " file\n" + url,
        video: videoDescriptor,
        rating: null,
        subtitles: []
    });
};
