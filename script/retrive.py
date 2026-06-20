import instaloader
from urllib.parse import urlparse

loader = instaloader.Instaloader(
    download_pictures=True,
    download_videos=True,
    download_video_thumbnails=False,
    download_comments=False,
    save_metadata=False
)

# 🔐 تسجيل دخول (ضروري)
USERNAME = "your_instagram_username"
PASSWORD = "your_instagram_password"

loader.login(USERNAME, PASSWORD)


def download_from_url(profile_url):
    path = urlparse(profile_url).path.strip("/")
    username = path.split("/")[0]

    profile = instaloader.Profile.from_username(loader.context, username)

    for post in profile.get_posts():
        loader.download_post(post, target=username)


download_from_url("https://www.instagram.com/titanium._group/")