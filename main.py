import asyncio
import json
import os
import shutil
from pathlib import Path
from urllib.parse import urlencode

import decky


class Plugin:
    def _validate_source_path(self, source_path: str) -> str:
        source_path = os.path.realpath(source_path)
        allowed_roots = (
            os.path.realpath(decky.DECKY_USER_HOME),
            "/run/media/deck",
        )

        if not any(os.path.commonpath((source_path, root)) == root for root in allowed_roots):
            raise ValueError("Media file is outside an allowed storage location")
        if not os.path.isfile(source_path):
            raise ValueError("Media file does not exist")

        return source_path

    async def _probe_video(self, source_path: str) -> dict[str, float | int]:
        source_path = self._validate_source_path(source_path)

        ffprobe = shutil.which("ffprobe")
        if not ffprobe:
            raise RuntimeError("ffprobe is not installed")

        process = await asyncio.create_subprocess_exec(
            ffprobe,
            "-v", "error",
            "-select_streams", "v:0",
            "-show_entries",
            "stream=width,height,sample_aspect_ratio:stream_tags=rotate:stream_side_data=rotation",
            "-of", "json",
            source_path,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )

        try:
            stdout, stderr = await asyncio.wait_for(process.communicate(), timeout=10)
        except asyncio.TimeoutError:
            process.kill()
            await process.wait()
            raise RuntimeError("Timed out while reading video metadata")

        if process.returncode != 0:
            message = stderr.decode("utf-8", errors="replace").strip()
            raise RuntimeError(message or "Could not read video metadata")

        streams = json.loads(stdout).get("streams", [])
        if not streams:
            raise ValueError("The selected file has no video stream")

        stream = streams[0]
        width = int(stream["width"])
        height = int(stream["height"])
        sample_aspect_ratio = stream.get("sample_aspect_ratio", "1:1")

        try:
            numerator, denominator = (int(value) for value in sample_aspect_ratio.split(":"))
            pixel_ratio = numerator / denominator if denominator else 1
        except (AttributeError, TypeError, ValueError):
            pixel_ratio = 1

        aspect_ratio = width * pixel_ratio / height
        rotation = stream.get("tags", {}).get("rotate", 0)
        for side_data in stream.get("side_data_list", []):
            if "rotation" in side_data:
                rotation = side_data["rotation"]
                break

        try:
            if abs(int(rotation)) % 180 == 90:
                aspect_ratio = 1 / aspect_ratio
        except (TypeError, ValueError):
            pass

        if not 0.25 <= aspect_ratio <= 4:
            raise ValueError("Video has an unsupported aspect ratio")

        return {
            "width": width,
            "height": height,
            "aspectRatio": aspect_ratio,
        }

    async def prepare_video(self, source_path: str) -> dict[str, float | int | str]:
        source_path = self._validate_source_path(source_path)
        metadata = await self._probe_video(source_path)
        player_path = Path(decky.DECKY_PLUGIN_DIR, "player.html").resolve().as_uri()
        player_url = f"{player_path}?{urlencode({'source': Path(source_path).as_uri()})}"

        return {
            **metadata,
            "sourcePath": source_path,
            "playerUrl": player_url,
        }

    async def next_video(self, source_path: str, extensions: list[str]) -> dict[str, float | int | str] | None:
        source_path = self._validate_source_path(source_path)
        supported = {f".{extension.lower().lstrip('.')}" for extension in extensions}
        directory = Path(source_path).parent
        candidates = sorted(
            (
                path.resolve()
                for path in directory.iterdir()
                if path.is_file() and path.suffix.lower() in supported
            ),
            key=lambda path: path.name.casefold(),
        )

        try:
            current_index = candidates.index(Path(source_path))
        except ValueError:
            return None

        for candidate in candidates[current_index + 1:]:
            try:
                return await self.prepare_video(str(candidate))
            except Exception as error:
                decky.logger.warning("Skipping %s: %s", candidate, error)

        return None
