import axios from "axios";

const ARCHIVE_API = "https://archive.org";

function isPublicDomain(licenseUrl = "") {
	const normalizedLicense = licenseUrl.toLowerCase();
	return normalizedLicense.includes("publicdomain") || normalizedLicense.includes("creativecommons.org/publicdomain/zero");
}

function getPlayableMp4(files = []) {
	return files.find((file) => file.name?.toLowerCase().endsWith(".mp4") && file.name !== "__ia_thumb.jpg");
}

export async function searchFreeClassics(req, res) {
	const searchTerm = req.query.query?.trim();
	const safeSearchTerm = searchTerm?.replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim();

	if (searchTerm && searchTerm.length > 100) {
		return res.status(400).json({ success: false, message: "Search term must be 100 characters or fewer." });
	}
	if (searchTerm && !safeSearchTerm) {
		return res.status(400).json({ success: false, message: "Enter a title using letters or numbers." });
	}

	try {
		const titleQuery = safeSearchTerm ? ` AND title:"${safeSearchTerm}"` : "";
		const searchResponse = await axios.get(`${ARCHIVE_API}/advancedsearch.php`, {
			params: {
				q: `mediatype:movies AND licenseurl:*publicdomain*${titleQuery}`,
				"fl[]": ["identifier", "title", "year", "licenseurl", "description"],
				rows: 12,
				page: 1,
				output: "json",
				sort: "downloads desc",
			},
			timeout: 12000,
		});

		const documents = searchResponse.data.response?.docs || [];
		const records = await Promise.all(
			documents.map(async (document) => {
				try {
					const metadataResponse = await axios.get(`${ARCHIVE_API}/metadata/${encodeURIComponent(document.identifier)}`, {
						timeout: 12000,
					});
					const metadata = metadataResponse.data.metadata || {};
					const licenseUrl = metadata.licenseurl || document.licenseurl || "";
					const videoFile = getPlayableMp4(metadataResponse.data.files);

					if (!isPublicDomain(licenseUrl) || !videoFile) return null;

					return {
						identifier: document.identifier,
						title: metadata.title || document.title || document.identifier,
						year: metadata.year || document.year || "",
						description: typeof metadata.description === "string" ? metadata.description.replace(/<[^>]*>/g, "").slice(0, 280) : "",
						licenseUrl,
						archiveUrl: `${ARCHIVE_API}/details/${encodeURIComponent(document.identifier)}`,
						videoUrl: `${ARCHIVE_API}/download/${encodeURIComponent(document.identifier)}/${encodeURIComponent(videoFile.name)}`,
					};
				} catch {
					return null;
				}
			}),
		);

		return res.json({ success: true, films: records.filter(Boolean) });
	} catch (error) {
		console.error("Internet Archive search failed:", error.message);
		return res.status(502).json({ success: false, message: "Free classics are temporarily unavailable." });
	}
}
