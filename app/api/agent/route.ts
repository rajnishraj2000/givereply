import { NextRequest, NextResponse } from "next/server";

export const runtime = 'edge';

export async function GET(req: NextRequest) {
    const url = new URL(req.url);
    const path = url.searchParams.get("path") || "/";

    if (path === "/") {
        const md = `# GiveReply\nGiveReply is an Instagram DM automation platform built for creators and businesses in India.\n\n## Developer & Agent Resources\n- [API Documentation](/docs)\n- [Sitemap](/sitemap.xml)\n- [LLMs.txt](/llms.txt)\n\nAutomate Instagram DMs when followers comment on your posts. Start with our free tier today!`;
        return new NextResponse(md, {
            status: 200,
            headers: {
                "Content-Type": "text/markdown",
                "Vary": "Accept",
            }
        });
    }

    // Default to 404 for any other path
    const md404 = `# 404 Not Found\n\nThe requested path \`${path}\` does not exist on GiveReply.\n\nPlease check our [Sitemap](/sitemap.xml) or [llms.txt](/llms.txt) to discover valid routes and agent instructions.`;
    return new NextResponse(md404, {
        status: 404,
        headers: {
            "Content-Type": "text/markdown",
            "Vary": "Accept",
        }
    });
}
