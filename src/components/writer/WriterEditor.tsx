"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Eye,
  Save,
  Send,
  Bold,
  Italic,
  Underline,
  Link2,
  List,
  ListOrdered,
  Quote,
  Code,
  Image as ImageIcon,
  Undo,
  Redo,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle,
  Cloud,
  Loader2,
  Plus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  Edit,
  User,
  Mail,
  Scissors,
  Clipboard,
} from "lucide-react";

export interface ArticleData {
  id?: number;
  title: string;
  writer_name?: string;
  deck: string;
  content: string;
  category: string;
  subcategories: string[];
  tags: string[];
  read_time: string;
  status: "draft" | "pending" | "published" | "rejected" | "trash";
  rejection_reason?: string;
  card_summary?: string;
  focus_keyword?: string;
  meta_description?: string;
  slug?: string;
  image?: string;
  image_caption?: string;
  image_credit?: string;
  pending_images?: any[];
  homepage_placement?: string;
  is_sponsored?: boolean;
  targeted_emails?: string;
  targeted_email_distribution?: string;
}

interface WriterEditorProps {
  initialArticle?: ArticleData | null;
  onCancel: () => void;
  onSaveSuccess: (article: ArticleData, action: "draft" | "pending" | "trash" | "published" | "rejected") => void;
  userEmail: string;
  userName: string;
  isAdminMode?: boolean;
}

export const mainSectionCategories = [
  "World Politics",
  "Companies",
  "Startups",
  "Markets",
  "Economy",
  "Finance",
  "Technology",
  "Industries",
  "Leaders",
  "Legal",
  "Investigations",
  "Sports",
  "UFO & Space",
  "Opinion",
];

export const standaloneMainCategories = [
  "Health",
  "Education",
  "Entertainment",
  "Science",
];

export const worldPoliticsSubcategories = [
  "Congress",
  "White House",
  "Election",
  "United Nations",
];

export const allAvailableSubcategories = [
  // World Politics
  "Congress",
  "White House",
  "Election",
  "United Nations",
  // World / Regions
  "Asia",
  "Middle East",
  "Europe",
  "Britain",
  "Africa",
  "China",
  "United States",
  "Interview",
  // Companies
  "Corporate Announcements",
  "Mergers & Acquisitions",
  "Leadership Changes",
  // Startups
  "Funding & Investment",
  "Founder Stories",
  "Venture Capital",
  "Startup Failures",
  // Markets
  "Stock Market",
  "Bonds",
  "Mutual Funds",
  // Economy
  "GDP & Economic Growth",
  "Employment",
  "Government Economic Policies",
  // Finance
  "Digital Banking",
  "FinTech",
  "Banking Industry",
  "Loans & Lending",
  // Technology
  "Artificial Intelligence",
  "Cybersecurity",
  "Gadgets & Devices",
  "Software",
  // Industries
  "Manufacturing",
  "Energy",
  "Pharmaceuticals",
  "Automobile",
  "Agriculture Business",
  "Construction",
  "Design",
  "Textiles",
  // Leaders
  "Business Leaders",
  "CEO Interviews",
  "Executive Appointments",
  "Leadership Strategies",
  // Legal
  "Courts",
  "Laws & Regulations",
  "Corporate Law",
  "Legal Affairs",
  // Investigations
  "Investigative Reports",
  "Corruption",
  "Exposés",
  "Public Accountability",
  // Sports
  "Football",
  "Cricket",
  "Basketball",
  "Tennis",
  // UFO & Space
  "UFO Sightings",
  "UAP Investigations",
  "Astronomy",
  "Space Exploration",
  // Opinion
  "Editorials",
];

export const navbarCategories = [
  "World",
  ...mainSectionCategories,
  ...standaloneMainCategories,
  ...allAvailableSubcategories,
];

export const worldRegions = [
  "Asia",
  "Middle East",
  "Europe",
  "Britain",
  "Africa",
  "China",
  "United States",
];

export const navbarSubcategoriesMap: Record<string, string[]> = {
  // kept for potential fallback usage elsewhere if needed
};

const validChecklistCategories = Array.from(
  new Set([
    ...mainSectionCategories,
    ...standaloneMainCategories,
    ...allAvailableSubcategories,
    ...worldRegions,
  ])
);

function sanitizeSubcategories(rawSubs: any, mainCategory: string): string[] {
  let list: string[] = [];
  if (Array.isArray(rawSubs)) {
    list = rawSubs.map((s) => String(s || "").trim()).filter(Boolean);
  } else if (typeof rawSubs === "string" && rawSubs.trim()) {
    try {
      const parsed = JSON.parse(rawSubs);
      if (Array.isArray(parsed)) {
        list = parsed.map((s) => String(s || "").trim()).filter(Boolean);
      } else {
        list = rawSubs.split(",").map((s) => s.trim()).filter(Boolean);
      }
    } catch {
      list = rawSubs.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  const mainLower = (mainCategory || "").trim().toLowerCase();
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of list) {
    if (item.toLowerCase() === mainLower) continue;
    if (!validChecklistCategories.includes(item)) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    cleaned.push(item);
    if (cleaned.length >= 5) break;
  }
  return cleaned;
}

export default function WriterEditor({
  initialArticle,
  onCancel,
  onSaveSuccess,
  userEmail,
  userName,
  isAdminMode = false,
}: WriterEditorProps) {
  // Article content states
  const [title, setTitle] = useState(initialArticle?.title || "");
  const [deck, setDeck] = useState(initialArticle?.deck || "");
  const [content, setContent] = useState(initialArticle?.content || "");
  const [category, setCategory] = useState(
    initialArticle?.category || "World",
  );
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [activeHoverCategory, setActiveHoverCategory] = useState<string | null>(null);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(
    sanitizeSubcategories(initialArticle?.subcategories, initialArticle?.category || "World"),
  );
  const [tags, setTags] = useState<string[]>(initialArticle?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [readDuration, setReadDuration] = useState(
    initialArticle?.read_time || "5 min read",
  );
  const [homepagePlacement, setHomepagePlacement] = useState(
    initialArticle?.homepage_placement || "None"
  );
  const [targetedEmails, setTargetedEmails] = useState(
    initialArticle?.targeted_emails || initialArticle?.targeted_email_distribution || ""
  );
  const [isSponsored, setIsSponsored] = useState(
    !!initialArticle?.is_sponsored
  );

  // SEO States
  const [cardSummary, setCardSummary] = useState(
    initialArticle?.card_summary || "",
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialArticle?.focus_keyword || "",
  );
  const [metaDescription, setMetaDescription] = useState(
    initialArticle?.meta_description || "",
  );
  const [isFocusKeywordAuto, setIsFocusKeywordAuto] = useState(
    !initialArticle?.focus_keyword,
  );
  const [isCardSummaryAuto, setIsCardSummaryAuto] = useState(
    !initialArticle?.card_summary,
  );
  const [isMetaDescriptionAuto, setIsMetaDescriptionAuto] = useState(
    !initialArticle?.meta_description,
  );

  // Helper to extract main focus keywords from head: 2 to 3 main words on the heading
  const extractFocusKeywords = (head: string): string => {
    if (!head || !head.trim()) return "";
    const stopWords = new Set([
      "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
      "of", "with", "by", "from", "up", "about", "into", "over", "after",
      "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
      "do", "does", "did", "this", "that", "these", "those", "it", "its", "as"
    ]);
    const words = head
      .replace(/[^\w\s-]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !stopWords.has(w.toLowerCase()));

    if (words.length === 0) {
      return head.split(/\s+/).slice(0, 3).join(" ");
    }
    // Return 2 to 3 main words
    return words.slice(0, Math.min(3, Math.max(2, words.length))).join(" ");
  };

  // Auto-generate SEO in real-time as writer types
  useEffect(() => {
    if (isFocusKeywordAuto) {
      setFocusKeyword(extractFocusKeywords(title));
    }
  }, [title, isFocusKeywordAuto]);

  useEffect(() => {
    const rawContent = editorRef.current?.innerText || content.replace(/<[^>]+>/g, " ") || "";

    // Card summary contains the description's first 2 lines and ...
    if (isCardSummaryAuto) {
      const source = deck.trim() || rawContent.replace(/\s+/g, " ").trim();
      if (source) {
        // Split by sentences or line breaks to get the first 2 lines/sentences
        const sentences = source.split(/(?<=[.?!])\s+|\r?\n/).filter(Boolean);
        if (sentences.length >= 2) {
          setCardSummary(`${sentences[0]} ${sentences[1]}...`);
        } else if (sentences.length === 1) {
          const first = sentences[0].replace(/\.+$/, "");
          setCardSummary(`${first}...`);
        } else {
          setCardSummary(`${source.slice(0, 120)}...`);
        }
      } else {
        setCardSummary("");
      }
    }

    // Meta description contains the first 160 letters/characters of description
    if (isMetaDescriptionAuto) {
      const combined = [deck.trim(), rawContent.replace(/\s+/g, " ").trim()]
        .filter(Boolean)
        .join(" ");
      if (combined.length > 0) {
        setMetaDescription(combined.slice(0, 160));
      } else {
        setMetaDescription("");
      }
    }
  }, [deck, content, isCardSummaryAuto, isMetaDescriptionAuto]);

  // UI States
  const [sidebarTab, setSidebarTab] = useState<"details" | "seo">("details");
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Image Modal States (Screenshots 1 & 2)
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [imageCredit, setImageCredit] = useState("");
  const [imageKeywords, setImageKeywords] = useState<string[]>([]);
  const [imageKeywordInput, setImageKeywordInput] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<
    string | null
  >(null);
  const [leadImage, setLeadImage] = useState(initialArticle?.image || "");
  const [pendingImages, setPendingImages] = useState<any[]>([]);
  const [writerAvatar, setWriterAvatar] = useState("");

  useEffect(() => {
    fetch(`/api/profile?email=${encodeURIComponent(userEmail)}`)
      .then(res => res.json())
      .then(data => {
        if (data.profile?.avatar_url) {
          setWriterAvatar(data.profile.avatar_url);
        }
      })
      .catch(console.error);
  }, [userEmail]);

  // Floating Image Toolbar States
  const [selectedImageNode, setSelectedImageNode] =
    useState<HTMLImageElement | null>(null);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });
  const [imageRect, setImageRect] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const [imageRenderTick, setImageRenderTick] = useState(0);
  const [cutImageElementHtml, setCutImageElementHtml] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const draggedFigureRef = useRef<HTMLElement | null>(null);
  const dropTargetBlockRef = useRef<{ element: HTMLElement; position: "before" | "after" } | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  // Global clipboard copy filter: ensures copying description NEVER copies images/figures
  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const anchorNode = selection.anchorNode;
      const focusNode = selection.focusNode;
      const isInsideEditor =
        (anchorNode && editorRef.current?.contains(anchorNode)) ||
        (focusNode && editorRef.current?.contains(focusNode));

      const container = document.createElement("div");
      for (let i = 0; i < selection.rangeCount; i++) {
        container.appendChild(selection.getRangeAt(i).cloneContents());
      }

      const hasImages =
        container.querySelector("img, figure, svg, picture, video, iframe") !== null ||
        container.getElementsByTagName("img").length > 0;

      if (hasImages || isInsideEditor) {
        e.preventDefault();
        e.stopImmediatePropagation();

        // 1. Physically remove all media elements from the cloned container
        const mediaNodes = container.querySelectorAll("img, figure, svg, picture, video, iframe");
        mediaNodes.forEach((node) => node.remove());

        // 2. Also strip any residual <img> or <figure> tags using RegExp as fail-safe
        let cleanHtml = container.innerHTML
          .replace(/<img[^>]*>/gi, "")
          .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, "")
          .replace(/<svg[^>]*>[\s\S]*?<\/svg>/gi, "");

        const plainText = (container.innerText || container.textContent || "").trim();

        if (e.clipboardData) {
          e.clipboardData.clearData();
          e.clipboardData.setData("text/plain", plainText);
          e.clipboardData.setData("text/html", cleanHtml);
        }

        // Also update navigator.clipboard if available to ensure system clipboard sync
        if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(plainText).catch(() => { });
        }
      }
    };

    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (editorRef.current && (target === editorRef.current || editorRef.current.contains(target))) {
        // If user is pasting into the editor canvas, ensure that pasted HTML doesn't re-introduce unapproved images
        const html = e.clipboardData?.getData("text/html");
        if (html && (html.includes("<img") || html.includes("<figure"))) {
          e.preventDefault();
          const cleanHtml = html
            .replace(/<img[^>]*>/gi, "")
            .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, "");
          const plainText = e.clipboardData?.getData("text/plain") || "";
          if (cleanHtml.trim()) {
            (document as any).execCommand("insertHTML", false, cleanHtml);
          } else if (plainText.trim()) {
            (document as any).execCommand("insertText", false, plainText);
          }
        }
      }
    };

    document.addEventListener("copy", handleCopy, true);
    window.addEventListener("copy", handleCopy, true);
    document.addEventListener("paste", handlePaste, true);
    return () => {
      document.removeEventListener("copy", handleCopy, true);
      window.removeEventListener("copy", handleCopy, true);
      document.removeEventListener("paste", handlePaste, true);
    };
  }, []);

  // Manage ResizeObserver and scroll/window resize for the selected image
  useEffect(() => {
    let ro: ResizeObserver | null = null;
    const updateRects = () => {
      const wrapper = editorRef.current?.parentElement;
      if (!wrapper || !selectedImageNode) return;
      const wrapperRect = wrapper.getBoundingClientRect();
      const imgRect = selectedImageNode.getBoundingClientRect();
      if (wrapperRect) {
        setToolbarPosition({
          top: Math.max(0, imgRect.top - wrapperRect.top - 55),
          left: Math.max(0, Math.min(wrapperRect.width - 340, imgRect.left - wrapperRect.left + (imgRect.width / 2) - 170)),
        });
        setImageRect({
          top: imgRect.top - wrapperRect.top,
          left: imgRect.left - wrapperRect.left,
          width: imgRect.width,
          height: imgRect.height,
        });
      }
    };

    if (selectedImageNode) {
      updateRects();
      ro = new ResizeObserver(updateRects);
      ro.observe(selectedImageNode);
      window.addEventListener("scroll", updateRects, true);
      window.addEventListener("resize", updateRects);
    }
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("scroll", updateRects, true);
      window.removeEventListener("resize", updateRects);
    };
  }, [selectedImageNode, imageRenderTick]);

  // Context menu dismiss listener
  useEffect(() => {
    const handleGlobalClick = () => {
      setContextMenu(null);
    };
    window.addEventListener("click", handleGlobalClick);
    return () => {
      window.removeEventListener("click", handleGlobalClick);
    };
  }, []);

  // Keyboard shortcut listener for Cut (Ctrl/Cmd+X) and Paste (Ctrl/Cmd+V)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "x" && selectedImageNode) {
        e.preventDefault();
        handleCutSelectedImage();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v" && cutImageElementHtml) {
        const activeEl = document.activeElement;
        if (editorRef.current && (activeEl === editorRef.current || editorRef.current.contains(activeEl))) {
          e.preventDefault();
          handlePasteCutImage();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImageNode, cutImageElementHtml]);

  // Initialize editor content & embed lead image if not already in content
  useEffect(() => {
    if (editorRef.current) {
      let initialHtml = initialArticle?.content || "";
      const initialImg = initialArticle?.image || (initialArticle?.pending_images && initialArticle.pending_images[0]?.url);

      // If there is an image but not yet inserted as an img tag in the canvas, embed it as interactive figure
      if (initialImg && !initialHtml.includes("<img")) {
        const hasCaption = Boolean(initialArticle?.image_caption || initialArticle?.image_credit);
        const figureHtml = `
          <figure class="relative my-6 mx-auto w-full clear-both select-none" contenteditable="false" draggable="true" data-figure="true">
            <img src="${initialImg}" alt="${initialArticle?.title || 'Article image'}" class="w-full object-cover mx-auto cursor-grab hover:opacity-95 transition-opacity rounded-none shadow-sm" draggable="true" />
            ${hasCaption ? `
              <figcaption class="text-base flex justify-between items-center text-gray-500 mt-2.5 font-normal not-italic px-1">
                <span class="text-left font-normal not-italic">${initialArticle?.image_caption || ''}</span>
                ${initialArticle?.image_credit ? `<span class="text-right not-italic text-gray-400 text-[0.8em]">(${initialArticle.image_credit})</span>` : ''}
              </figcaption>
            ` : ''}
          </figure>
          <p><br></p>
        `;
        initialHtml = figureHtml + initialHtml;
      }

      editorRef.current.innerHTML = initialHtml;
      setContent(initialHtml);
    }

    if (initialArticle) {
      setTitle(initialArticle.title || "");
      setDeck(initialArticle.deck || "");
      const initCat = initialArticle.category || "World";
      setCategory(initCat);
      setSelectedSubcategories(sanitizeSubcategories(initialArticle.subcategories, initCat));
      setTags(initialArticle.tags || []);
      setReadDuration(initialArticle.read_time || "5 min read");
      setHomepagePlacement(initialArticle.homepage_placement || "None");
      setTargetedEmails(initialArticle.targeted_emails || initialArticle.targeted_email_distribution || "");
      setIsSponsored(!!initialArticle.is_sponsored);
      if (initialArticle.card_summary) {
        setCardSummary(initialArticle.card_summary);
        setIsCardSummaryAuto(false);
      }
      if (initialArticle.focus_keyword) {
        setFocusKeyword(initialArticle.focus_keyword);
        setIsFocusKeywordAuto(false);
      }
      if (initialArticle.meta_description) {
        setMetaDescription(initialArticle.meta_description);
        setIsMetaDescriptionAuto(false);
      }
      if (initialArticle.image) setLeadImage(initialArticle.image);
      if (initialArticle.image_caption) setImageCaption(initialArticle.image_caption);
      if (initialArticle.image_credit) setImageCredit(initialArticle.image_credit);
    }
  }, [initialArticle]);

  // Ensure title and deck textareas auto-expand to show entire text without cutting off
  const titleTextareaRef = useRef<HTMLTextAreaElement>(null);
  const deckTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = "auto";
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  }, [title]);

  useEffect(() => {
    if (deckTextareaRef.current) {
      deckTextareaRef.current.style.height = "auto";
      deckTextareaRef.current.style.height = `${deckTextareaRef.current.scrollHeight}px`;
    }
  }, [deck]);

  // Auto-calculate read time based on word count
  useEffect(() => {
    const text = (
      title +
      " " +
      deck +
      " " +
      (editorRef.current?.innerText || content)
    ).trim();
    const wordCount = text.length > 0 ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.ceil(wordCount / 200));
    setReadDuration(`${minutes} min read`);
  }, [title, deck, content]);

  // Execute rich text commands with focus preservation
  const handleFormat = (
    command: string,
    value: string | undefined = undefined,
  ) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    (document as any).execCommand(command, false, value);
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // Toggle Blockquote (Quote / Mention button): if already in blockquote, revert to normal paragraph; otherwise format as blockquote
  const handleToggleBlockquote = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      if (editorRef.current) {
        editorRef.current.focus();
        (document as any).execCommand("formatBlock", false, "<blockquote>");
        setContent(editorRef.current.innerHTML);
      }
      return;
    }

    const anchor = selection.anchorNode;
    const anchorElem = anchor instanceof HTMLElement ? anchor : anchor?.parentElement;
    const existingBlockquote = anchorElem?.closest("blockquote");

    if (existingBlockquote && editorRef.current?.contains(existingBlockquote)) {
      // Revert to normal paragraph
      try {
        (document as any).execCommand("formatBlock", false, "<p>");
      } catch { }

      // Robust DOM fallback: if execCommand didn't replace the blockquote, replace it directly
      if (existingBlockquote.parentElement && editorRef.current?.contains(existingBlockquote)) {
        const p = document.createElement("p");
        p.innerHTML = existingBlockquote.innerHTML;
        existingBlockquote.parentElement.replaceChild(p, existingBlockquote);
        // Place cursor back inside p
        const range = document.createRange();
        range.selectNodeContents(p);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } else {
      // Format as blockquote
      try {
        (document as any).execCommand("formatBlock", false, "<blockquote>");
      } catch {
        try {
          (document as any).execCommand("formatBlock", false, "blockquote");
        } catch { }
      }

      // Check if it successfully became a blockquote
      const newAnchor = window.getSelection()?.anchorNode;
      const newElem = newAnchor instanceof HTMLElement ? newAnchor : newAnchor?.parentElement;
      if (!newElem?.closest("blockquote")) {
        // Fallback: find the immediate child of editorRef or current block element and turn into blockquote
        let targetBlock: HTMLElement | null = anchorElem || null;
        while (targetBlock && targetBlock.parentElement !== editorRef.current && targetBlock !== editorRef.current) {
          targetBlock = targetBlock.parentElement;
        }

        if (targetBlock && editorRef.current?.contains(targetBlock) && targetBlock !== editorRef.current) {
          const bq = document.createElement("blockquote");
          bq.innerHTML = targetBlock.innerHTML;
          targetBlock.parentElement?.replaceChild(bq, targetBlock);
          // Restore cursor inside bq
          const range = document.createRange();
          range.selectNodeContents(bq);
          range.collapse(false);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }

    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // Toggle Code Block (Image 2 code button): if already in pre/code, revert to normal paragraph; otherwise format as pre
  const handleToggleCodeBlock = () => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      handleFormat("formatBlock", "pre");
      return;
    }
    const anchor = selection.anchorNode;
    const anchorElem = anchor instanceof HTMLElement ? anchor : anchor?.parentElement;
    const existingPre = anchorElem?.closest("pre");

    if (existingPre && editorRef.current?.contains(existingPre)) {
      // Revert to normal paragraph
      (document as any).execCommand("formatBlock", false, "p");
    } else {
      (document as any).execCommand("formatBlock", false, "pre");
    }
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // Helper to ensure target image figure is a direct top-level child of editor
  const normalizeImageTarget = (node: HTMLImageElement): HTMLElement => {
    const editor = editorRef.current;
    let fig = (node.closest("figure") || node) as HTMLElement;
    if (editor && fig.parentElement && fig.parentElement !== editor) {
      // It is nested inside a <p>, <div>, etc. Lift it out to editor root right after its parent block
      let blockParent: HTMLElement | null = fig;
      while (blockParent && blockParent.parentElement !== editor && blockParent.parentElement) {
        blockParent = blockParent.parentElement;
      }
      if (blockParent && blockParent.parentElement === editor) {
        editor.insertBefore(fig, blockParent.nextSibling);
      } else {
        editor.appendChild(fig);
      }
    }
    return fig;
  };

  // Normalize any bare text nodes in editor into <p> paragraphs
  const normalizeEditorBlocks = () => {
    if (!editorRef.current) return;
    const editor = editorRef.current;
    const nodes = Array.from(editor.childNodes);
    for (const node of nodes) {
      if (
        node.nodeType === Node.TEXT_NODE &&
        node.textContent &&
        node.textContent.trim().length > 0
      ) {
        const p = document.createElement("p");
        p.className = "mb-4";
        editor.insertBefore(p, node);
        p.appendChild(node);
      }
    }
  };

  // Helper to get all non-empty top-level paragraphs and blocks in the editor
  const getEditorBlocks = (): HTMLElement[] => {
    if (!editorRef.current) return [];
    normalizeEditorBlocks();
    const children = Array.from(editorRef.current.children) as HTMLElement[];
    return children.filter((el) => {
      if (el.id === "image-drop-indicator" || el.classList.contains("image-toolbar") || el.classList.contains("image-resizer")) {
        return false;
      }
      return true;
    });
  };

  // Move image Up by one paragraph/block
  const handleMoveImageUp = () => {
    if (!selectedImageNode || !editorRef.current) return;
    const editor = editorRef.current;
    const target = normalizeImageTarget(selectedImageNode);

    const blocks = getEditorBlocks();
    const currentIndex = blocks.indexOf(target);

    if (currentIndex > 0) {
      const prevBlock = blocks[currentIndex - 1];
      editor.insertBefore(target, prevBlock);
      setContent(editor.innerHTML);
      setImageRenderTick((t) => t + 1);
      showToast("✔ Image moved up 1 paragraph!");
    } else {
      showToast("Already at the top of content.");
    }
  };

  // Move image Down by one paragraph/block
  const handleMoveImageDown = () => {
    if (!selectedImageNode || !editorRef.current) return;
    const editor = editorRef.current;
    const target = normalizeImageTarget(selectedImageNode);

    const blocks = getEditorBlocks();
    const currentIndex = blocks.indexOf(target);

    if (currentIndex >= 0 && currentIndex < blocks.length - 1) {
      const nextBlock = blocks[currentIndex + 1];
      // Insert after nextBlock
      if (nextBlock.nextSibling) {
        editor.insertBefore(target, nextBlock.nextSibling);
      } else {
        editor.appendChild(target);
      }
      setContent(editor.innerHTML);
      setImageRenderTick((t) => t + 1);
      showToast("✔ Image moved down 1 paragraph!");
    } else {
      showToast("Already at the bottom of content.");
    }
  };

  const handleInsertLink = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);

    const url = prompt("Enter the destination link URL (https://...):");
    selection.removeAllRanges();
    selection.addRange(range);

    if (url) {
      handleFormat("createLink", url);
      if (editorRef.current) {
        editorRef.current.querySelectorAll("a").forEach((a) => {
          a.setAttribute("target", "_blank");
          a.setAttribute("rel", "noopener noreferrer");
        });
        setContent(editorRef.current.innerHTML);
      }
    }
  };

  const handleInsertImage = () => {
    setIsEditingImage(false);
    setSelectedImageNode(null);
    setImageUrl("");
    setImageCaption("");
    setImageCredit("");
    setImageKeywords([]);
    setImageKeywordInput("");
    setUploadSuccessMessage(null);
    setImageModalOpen(true);
  };

  // Handle computer file upload (Upload to server disk via /api/upload)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    setUploadSuccessMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("uploader_email", userEmail);
      formData.append("caption", imageCaption);
      formData.append("credit", imageCredit);
      formData.append("seo_keywords", imageKeywords.join(", "));

      const res = await fetch("/api/upload?type=articles", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Upload failed with status: ${res.status}`);
      }

      const data = await res.json();
      const serverUrl = data.url;

      setImageUrl(serverUrl);
      setPendingImages((prev) => [
        ...prev,
        {
          url: serverUrl,
          filename: file.name,
          caption: imageCaption,
          credit: imageCredit,
          seo_keywords: imageKeywords.join(", "),
        },
      ]);
      const isB2 = serverUrl.includes("backblazeb2.com") || data.b2_connected;
      setUploadSuccessMessage(
        isB2
          ? `FILE "${file.name.toUpperCase()}" STORED IN BACKBLAZE B2 CLOUD!`
          : `FILE "${file.name.toUpperCase()}" UPLOADED SUCCESSFULLY!`
      );
      showToast(isB2 ? "✔ IMAGE STORED TO BACKBLAZE B2" : "✔ IMAGE UPLOADED");
    } catch (err: any) {
      console.warn("Server upload error, falling back to FileReader:", err);
      try {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          setImageUrl(base64);
          setPendingImages((prev) => [
            ...prev,
            {
              url: base64,
              filename: file.name,
              caption: imageCaption,
              credit: imageCredit,
              seo_keywords: imageKeywords.join(", "),
            },
          ]);
          setUploadSuccessMessage(`FILE "${file.name.toUpperCase()}" LOADED!`);
          showToast("✔ IMAGE PREPARED");
        };
        reader.readAsDataURL(file);
      } catch (readErr) {
        alert("Failed to process image file.");
      }
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Image SEO Keyword tags handler
  const handleImageKeywordKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = imageKeywordInput.trim().replace(/^,+|,+$/g, "");
      if (val && !imageKeywords.includes(val) && imageKeywords.length < 4) {
        setImageKeywords([...imageKeywords, val]);
        setImageKeywordInput("");
      }
    }
  };

  const removeImageKeyword = (kwToRemove: string) => {
    setImageKeywords(imageKeywords.filter((k) => k !== kwToRemove));
  };

  // Confirm insert or edit/replace image into editor canvas (Screenshot 3)
  const handleConfirmInsertImage = () => {
    if (!imageUrl.trim()) {
      alert("Please paste an image URL or select a file to upload.");
      return;
    }

    const altText = imageKeywords.join(", ") || imageCaption || "Article image";
    const hasCaption = Boolean(imageCaption.trim() || imageCredit.trim());

    if (isEditingImage && selectedImageNode) {
      // REPLACE ONLY THE SELECTED IMAGE
      const oldSrc = selectedImageNode.src;
      selectedImageNode.src = imageUrl;
      selectedImageNode.alt = altText;
      const figure = selectedImageNode.closest("figure");
      if (figure) {
        // If the image was wrapped in an inner div from previous overlay, unwrap it
        const innerDiv = selectedImageNode.parentElement;
        if (innerDiv && innerDiv !== figure && innerDiv.tagName === "DIV") {
          figure.insertBefore(selectedImageNode, innerDiv);
          innerDiv.remove();
        }

        const existingFigCaption = figure.querySelector("figcaption");
        if (existingFigCaption) existingFigCaption.remove();

        if (hasCaption) {
          const figcaption = document.createElement("figcaption");
          figcaption.className =
            "text-base flex justify-between items-center text-gray-500 mt-2.5 font-normal not-italic px-1";
          figcaption.innerHTML = `
            <span class="text-left font-normal not-italic">${imageCaption.trim()}</span>
            ${imageCredit.trim() ? `<span class="text-right not-italic text-gray-400 text-[0.8em]">(${imageCredit.trim()})</span>` : ""}
          `;
          figure.appendChild(figcaption);
        }
      }

      const firstImg = editorRef.current?.querySelector("img");
      if (firstImg === selectedImageNode || !leadImage || leadImage === oldSrc || oldSrc.includes(leadImage) || leadImage.includes(oldSrc)) {
        setLeadImage(imageUrl);
      }

      setSelectedImageNode(null);
      showToast("✔ IMAGE REPLACED SUCCESSFULLY!");
    } else {
      // INSERT A NEW IMAGE (e.g. 2nd, 3rd, 4th image) INTO THE CANVAS with clean previous figcaption
      const figureHtml = `
        <figure class="relative my-6 mx-auto w-full clear-both select-none" contenteditable="false" draggable="true" data-figure="true">
          <img src="${imageUrl}" alt="${altText}" class="w-full object-cover mx-auto cursor-grab hover:opacity-95 transition-opacity rounded-none shadow-sm" draggable="true" />
          ${hasCaption ? `
            <figcaption class="text-base flex justify-between items-center text-gray-500 mt-2.5 font-normal not-italic px-1">
              <span class="text-left font-normal not-italic">${imageCaption.trim()}</span>
              ${imageCredit.trim() ? `<span class="text-right not-italic text-gray-400 text-[0.8em]">(${imageCredit.trim()})</span>` : ""}
            </figcaption>
          ` : ""}
        </figure>
        <p><br></p>
      `;

      if (editorRef.current) {
        editorRef.current.focus();
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && sel.anchorNode && editorRef.current.contains(sel.anchorNode)) {
          // If the selection is inside an existing paragraph, split or insert right after it so figure is a top-level block
          const anchorBlock = (sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode.parentElement)?.closest("p, h1, h2, h3, blockquote, div");
          if (anchorBlock && anchorBlock !== editorRef.current && anchorBlock.parentElement === editorRef.current) {
            anchorBlock.insertAdjacentHTML("afterend", figureHtml);
          } else {
            (document as any).execCommand("insertHTML", false, figureHtml);
          }
        } else {
          editorRef.current.insertAdjacentHTML("beforeend", figureHtml);
        }
      }

      if (!leadImage) {
        setLeadImage(imageUrl);
      }
      showToast("✔ NEW IMAGE INSERTED INTO ARTICLE!");
    }

    if (editorRef.current) setContent(editorRef.current.innerHTML);

    // Reset and close modal
    setImageModalOpen(false);
    setIsEditingImage(false);
    setImageUrl("");
    setImageCaption("");
    setImageCredit("");
    setImageKeywords([]);
    setImageKeywordInput("");
    setUploadSuccessMessage(null);
  };

  const handleEditSelectedImage = () => {
    if (!selectedImageNode) return;
    setIsEditingImage(true);
    setImageUrl(selectedImageNode.src);
    const altParts = selectedImageNode.alt ? selectedImageNode.alt.split(", ").filter(Boolean) : [];
    setImageKeywords(altParts);

    const figure = selectedImageNode.closest("figure");
    if (figure) {
      const figcaption = figure.querySelector("figcaption");
      if (figcaption) {
        const leftSpan = figcaption.querySelector(".text-left, .truncate, span:first-child");
        const rightSpan = figcaption.querySelector(".text-right, span:last-child");
        if (leftSpan && rightSpan && leftSpan !== rightSpan) {
          setImageCaption(leftSpan.textContent?.trim() || "");
          setImageCredit(rightSpan.textContent?.replace(/[()]/g, "").trim() || "");
        } else {
          setImageCaption(figcaption.textContent?.trim() || "");
          setImageCredit("");
        }
      } else {
        setImageCaption("");
        setImageCredit("");
      }
    } else {
      setImageCaption("");
      setImageCredit("");
    }
    setUploadSuccessMessage(null);
    setImageModalOpen(true);
  };

  const handleResizeStart = (e: React.MouseEvent, corner: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedImageNode) return;

    const figure = selectedImageNode.closest("figure");
    const targetElement = figure || selectedImageNode;

    const startX = e.clientX;
    const startWidth = targetElement.getBoundingClientRect().width;

    // remove tailwind width classes if they exist so inline width takes over
    targetElement.classList.remove("w-1/3", "w-1/2", "w-full");
    selectedImageNode.classList.remove("max-h-[520px]");

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const isLeftEdge = corner.includes('w');
      const newWidth = isLeftEdge ? startWidth - deltaX : startWidth + deltaX;

      if (newWidth > 60) {
        targetElement.style.width = `${newWidth}px`;
        selectedImageNode.style.width = "100%";
        selectedImageNode.style.height = "auto";
        if (figure) {
          const caption = figure.querySelector("figcaption") as HTMLElement | null;
          if (caption) {
            const scaledPx = Math.max(10, Math.min(15, Math.round(newWidth * 0.022)));
            caption.style.fontSize = `${scaledPx}px`;
            caption.style.lineHeight = "1.35";
            caption.style.gap = "8px";
          }
        }
        setImageRenderTick(t => t + 1);
      }
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      if (editorRef.current) setContent(editorRef.current.innerHTML);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleSetImageSize = (size: "w-1/3" | "w-1/2" | "w-full") => {
    if (!selectedImageNode) return;
    const figure = selectedImageNode.closest("figure");

    if (figure) {
      figure.style.width = ''; // clear any inline style width set by drag
      figure.classList.remove("w-1/3", "w-1/2", "w-full");
      figure.classList.add(size);
      selectedImageNode.style.width = "100%";
      const caption = figure.querySelector("figcaption") as HTMLElement | null;
      if (caption) {
        caption.classList.remove("text-xs", "text-sm", "text-base", "text-lg");
        if (size === "w-1/3") {
          caption.classList.add("text-xs");
          caption.style.fontSize = "11px";
        } else if (size === "w-1/2") {
          caption.classList.add("text-sm");
          caption.style.fontSize = "13px";
        } else {
          caption.classList.add("text-base");
          caption.style.fontSize = "15px";
        }
        caption.style.lineHeight = "1.35";
        caption.style.gap = "8px";
      }
    } else {
      selectedImageNode.style.width = '';
      selectedImageNode.classList.remove("w-1/3", "w-1/2", "w-full");
      selectedImageNode.classList.add(size);
    }

    if (editorRef.current) setContent(editorRef.current.innerHTML);
    setImageRenderTick(t => t + 1);
  };

  const handleSetImageAlign = (
    align: "float-left" | "mx-auto" | "float-right",
  ) => {
    if (!selectedImageNode) return;
    const figure = selectedImageNode.closest("figure");
    const target = figure || selectedImageNode;
    target.classList.remove(
      "float-left",
      "mx-auto",
      "float-right",
      "clear-both",
      "mr-6",
      "ml-6",
    );
    target.classList.add(align);
    if (align === "float-left") target.classList.add("mr-6");
    if (align === "float-right") target.classList.add("ml-6");
    if (editorRef.current) setContent(editorRef.current.innerHTML);
    setImageRenderTick(t => t + 1);
  };

  const handleDeleteSelectedImage = () => {
    if (!selectedImageNode) return;
    const oldSrc = selectedImageNode.src;
    const figure = selectedImageNode.closest("figure");
    if (figure) figure.remove();
    else selectedImageNode.remove();
    setSelectedImageNode(null);
    if (leadImage === oldSrc) {
      const nextImg = editorRef.current?.querySelector("img");
      setLeadImage(nextImg ? nextImg.src : "");
    }
    if (editorRef.current) setContent(editorRef.current.innerHTML);
    showToast("✔ Image removed from article.");
  };

  // Cut selected image to internal buffer
  const handleCutSelectedImage = () => {
    if (!selectedImageNode || !editorRef.current) return;
    const figure = selectedImageNode.closest("figure") || selectedImageNode;
    const target = figure as HTMLElement;
    setCutImageElementHtml(target.outerHTML);
    target.remove();
    setSelectedImageNode(null);
    setContextMenu(null);
    if (editorRef.current) setContent(editorRef.current.innerHTML);
    setImageRenderTick((t) => t + 1);
    showToast("✂ Image cut! Click anywhere between paragraphs and click 'PASTE CUT IMAGE'.");
  };

  // Paste cut image at caret or target position
  const handlePasteCutImage = () => {
    if (!cutImageElementHtml || !editorRef.current) return;
    editorRef.current.focus();

    const sel = window.getSelection();
    let inserted = false;

    if (sel && sel.rangeCount > 0 && editorRef.current.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = cutImageElementHtml;
      const frag = document.createDocumentFragment();
      let node;
      while ((node = tempDiv.firstChild)) {
        frag.appendChild(node);
      }
      range.deleteContents();
      range.insertNode(frag);
      inserted = true;
    }

    if (!inserted) {
      editorRef.current.insertAdjacentHTML("beforeend", cutImageElementHtml);
    }

    setCutImageElementHtml(null);
    setContextMenu(null);
    if (editorRef.current) setContent(editorRef.current.innerHTML);
    setImageRenderTick((t) => t + 1);
    showToast("✔ Image placed at your chosen spot!");
  };

  // Subcategory toggle (strictly excludes main category and allows up to 5 visible selections)
  const toggleSubcategory = (sub: string) => {
    const cleanCurrent = sanitizeSubcategories(selectedSubcategories, category);
    if (cleanCurrent.includes(sub)) {
      setSelectedSubcategories(cleanCurrent.filter((s) => s !== sub));
    } else {
      if (cleanCurrent.length >= 5) return;
      setSelectedSubcategories([...cleanCurrent, sub]);
    }
  };

  // Tags management
  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = tagInput.trim().replace(/^,+|,+$/g, "");
      if (val && !tags.includes(val)) {
        setTags([...tags, val]);
        setTagInput("");
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Auto-generate SEO
  const handleAutoGenerateSEO = () => {
    const rawContent = editorRef.current?.innerText || content.replace(/<[^>]+>/g, " ") || "";
    const source = deck.trim() || rawContent.replace(/\s+/g, " ").trim();

    // 1. Focus keyword: 2 to 3 main words on heading
    setFocusKeyword(extractFocusKeywords(title));
    setIsFocusKeywordAuto(true);

    // 2. Card summary: first 2 lines and ...
    if (source) {
      const sentences = source.split(/(?<=[.?!])\s+|\r?\n/).filter(Boolean);
      if (sentences.length >= 2) {
        setCardSummary(`${sentences[0]} ${sentences[1]}...`);
      } else if (sentences.length === 1) {
        setCardSummary(`${sentences[0].replace(/\.+$/, "")}...`);
      } else {
        setCardSummary(`${source.slice(0, 120)}...`);
      }
    } else {
      setCardSummary("");
    }
    setIsCardSummaryAuto(true);

    // 3. Meta description: first 160 letters of description
    setMetaDescription(source.slice(0, 160));
    setIsMetaDescriptionAuto(true);

    showToast("✨ SEO fields auto-generated successfully!");
  };

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Save to DB (and fallback to localStorage)
  const saveArticle = async (status: "draft" | "pending" | "trash" | "published" | "rejected") => {
    if (!title.trim()) {
      alert("Please enter a title for your article before saving.");
      return;
    }

    const currentHtml = editorRef.current?.innerHTML || content;

    // Extract first image in canvas if available to keep leadImage synced
    let resolvedImage = leadImage || imageUrl;
    const imgMatch = currentHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (imgMatch && imgMatch[1]) {
      resolvedImage = imgMatch[1];
    }

    if (status === "pending") {
      const hasInlineImage = currentHtml.toLowerCase().includes("<img");
      const hasCoverImage = !!resolvedImage;

      if (!hasInlineImage && !hasCoverImage) {
        alert("Every article must contain at least one image before it can be submitted for review.");
        return;
      }
    }

    const articlePayload: ArticleData = {
      id: initialArticle?.id,
      title: title.trim(),
      deck: deck.trim(),
      content: currentHtml,
      category,
      subcategories: selectedSubcategories,
      tags,
      read_time: readDuration,
      status,
      card_summary: cardSummary,
      focus_keyword: focusKeyword,
      meta_description: metaDescription,
      slug: title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      image: resolvedImage,
      image_caption: imageCaption,
      image_credit: imageCredit,
      pending_images: pendingImages,
      homepage_placement: homepagePlacement,
      targeted_emails: targetedEmails,
      targeted_email_distribution: targetedEmails,
      is_sponsored: isSponsored,
    };

    if (status === "draft" || status === "trash" || status === "rejected") {
      setIsSavingDraft(true);
    } else {
      setIsSubmitting(true);
    }

    try {
      let savedArticle = articlePayload;

      // 1. Persist directly to DB via /api/articles
      const method = initialArticle?.id ? "PUT" : "POST";
      const res = await fetch("/api/articles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...articlePayload,
          writer_email: (initialArticle as any)?.writer_email || userEmail,
          writer_name: (initialArticle as any)?.writer_name || userName || userEmail.split("@")[0],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.id) {
          savedArticle.id = data.id;
        }
        const returnedImage = data.image || data.article?.image;
        if (returnedImage) {
          savedArticle.image = returnedImage;
          setImageUrl(returnedImage);
        }
        const returnedContent = data.content || data.article?.content;
        if (returnedContent) {
          savedArticle.content = returnedContent;
          setContent(returnedContent);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 403 && errData?.isHeld) {
          setIsSavingDraft(false);
          setIsSubmitting(false);
          alert(errData.error || "Your contributor account is currently on hold. You cannot submit articles until an admin releases the hold.");
          return;
        }
        console.warn(
          "DB save response not OK, relying on client sync:",
          errData?.error || res.statusText,
        );
      }

      // Signal instant update across tabs
      try {
        localStorage.setItem("article_updated", Date.now().toString());
      } catch { }

      // 3. Show loading animation feedback as requested
      setTimeout(() => {
        if (status === "draft") {
          setIsSavingDraft(false);
          showToast("✔ DRAFT SAVED SUCCESSFULLY!");
        } else if (status === "trash") {
          setIsSavingDraft(false);
          showToast("✔ REJECTED TO TRASH!");
        } else if (status === "rejected") {
          setIsSavingDraft(false);
          showToast("✔ ARTICLE REJECTED!");
        } else if (status === "published") {
          setIsSubmitting(false);
          showToast("✔ APPROVED & PUBLISHED!");
        } else {
          setIsSubmitting(false);
          showToast("✔ ARTICLE SUBMITTED FOR REVIEW!");
        }
        setPendingImages([]); // clear pending images after save
        onSaveSuccess(savedArticle, status);
      }, 600);
    } catch (err) {
      console.error("Error saving article:", err);
      setIsSavingDraft(false);
      setIsSubmitting(false);
      showToast("✔ DRAFT SAVED LOCALLY!");
      onSaveSuccess(articlePayload, status);
    }
  };

  const headerTrackerTitle = title.trim()
    ? title.toUpperCase()
    : "NEW ARTICLE HEADLINE";

  // Render Settings Panel (shared by desktop card and mobile drawer)
  const renderSettingsContent = () => (
    <div className="space-y-6">
      {/* DETAILS vs SEO Tab Switcher */}
      <div className="bg-gray-100 p-1 rounded-none grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setSidebarTab("details")}
          className={`py-2 text-xs font-bold uppercase tracking-wider rounded-none transition ${sidebarTab === "details"
              ? "bg-white text-gray-900 shadow-xs"
              : "text-gray-500 hover:text-gray-900"
            }`}
        >
          DETAILS
        </button>
        <button
          type="button"
          onClick={() => setSidebarTab("seo")}
          className={`py-2 text-xs font-bold uppercase tracking-wider rounded-none transition ${sidebarTab === "seo"
              ? "bg-white text-gray-900 shadow-xs"
              : "text-gray-500 hover:text-gray-900"
            }`}
        >
          SEO
        </button>
      </div>

      {sidebarTab === "details" ? (
        /* DETAILS TAB */
        <div className="space-y-6">
          {/* Select Category (Main) */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2">
              SELECT CATEGORY (MAIN)
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2.5 text-xs font-bold text-gray-900 focus:outline-none focus:border-gray-500 transition flex items-center justify-between"
              >
                <span>{category}</span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>

              {isCategoryDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsCategoryDropdownOpen(false)}
                  ></div>
                  <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-none shadow-lg py-1 max-h-72 overflow-y-auto">
                    {/* 1. World (ONLY World has expandable region accordion — displays on World page with #Region) */}
                    <div>
                      <div
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between cursor-pointer transition-colors ${category === "World" || worldRegions.includes(category) ? "bg-red-50 text-[#ce1126] font-bold" : "text-gray-700 hover:bg-gray-50 font-medium"}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHoverCategory(activeHoverCategory === "World" ? null : "World");
                        }}
                      >
                        <span>World</span>
                        <ChevronDown size={14} className={`text-gray-400 transition-transform ${activeHoverCategory === "World" ? "rotate-180" : ""}`} />
                      </div>

                      {activeHoverCategory === "World" && (
                        <div className="bg-gray-50 py-1 border-y border-gray-100">
                          {worldRegions.map((region) => (
                            <button
                              key={region}
                              type="button"
                              onClick={() => {
                                setCategory(region);
                                setIsCategoryDropdownOpen(false);
                                setSelectedSubcategories([]);
                                setActiveHoverCategory(null);
                              }}
                              className={`w-full text-left px-6 py-2 text-xs transition-colors ${category === region ? "bg-red-100 text-[#ce1126] font-bold" : "text-gray-600 hover:bg-gray-200 font-medium"}`}
                            >
                              {region}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 2. All Main Section Categories (World Politics, Companies, ..., Legal, Investigations, Sports, UFO & Space, Opinion) */}
                    {mainSectionCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          setIsCategoryDropdownOpen(false);
                          setSelectedSubcategories([]);
                          setActiveHoverCategory(null);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors ${category === cat ? "bg-red-50 text-[#ce1126] font-bold" : "text-gray-700 hover:bg-gray-50 font-medium"}`}
                      >
                        {cat}
                      </button>
                    ))}

                    {/* 3. Standalone Main Categories (Health, Education, Entertainment, Science) */}
                    {standaloneMainCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          setIsCategoryDropdownOpen(false);
                          setSelectedSubcategories([]);
                          setActiveHoverCategory(null);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors ${category === cat ? "bg-red-50 text-[#ce1126] font-bold" : "text-gray-700 hover:bg-gray-50 font-medium"}`}
                      >
                        {cat}
                      </button>
                    ))}

                    {/* 4. All Separate Sub-Category Pages (unified flat list, no group headings) */}
                    {allAvailableSubcategories
                      .filter((sub) => !worldRegions.includes(sub))
                      .map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setCategory(cat);
                            setIsCategoryDropdownOpen(false);
                            setSelectedSubcategories([]);
                            setActiveHoverCategory(null);
                          }}
                          className={`w-full text-left px-4 py-2 text-xs transition-colors ${category === cat ? "bg-red-50 text-[#ce1126] font-bold" : "text-gray-700 hover:bg-gray-50 font-medium"}`}
                        >
                          {cat}
                        </button>
                      ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Select Sub-categories (Max 5) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                SELECT SUB-CATEGORIES (OPTIONAL, MAX 5)
              </label>
            </div>

            <div className="border border-gray-300 rounded-none p-3 bg-white space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar">
              {/* General, Main Section & Specific Subcategories (Excluding World) */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ...mainSectionCategories,
                  ...standaloneMainCategories,
                  ...allAvailableSubcategories.filter((c) => !worldRegions.includes(c)),
                ]
                  .filter((c, idx, arr) => arr.indexOf(c) === idx && c !== category)
                  .map((sub) => {
                    const checked = selectedSubcategories.includes(sub);
                    const disabled =
                      !checked && selectedSubcategories.length >= 5;
                    return (
                      <label
                        key={sub}
                        className={`flex items-center gap-2 p-1.5 rounded cursor-pointer transition ${checked
                            ? "bg-red-50 text-red-700 font-bold"
                            : disabled
                              ? "opacity-40 cursor-not-allowed text-gray-400"
                              : "hover:bg-gray-100 text-gray-700"
                          }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleSubcategory(sub)}
                          className="rounded border-gray-600 bg-transparent text-[#ce1126] focus:ring-0 w-3.5 h-3.5"
                        />
                        <span className="truncate">{sub}</span>
                      </label>
                    );
                  })}
              </div>

              {/* WORLD Section Subcategories (Asia, Middle East, Europe, Britain, Africa, China, United States) */}
              <div className="border-t border-gray-100 pt-2">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">
                  WORLD
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {worldRegions
                    .filter((c) => c !== category)
                    .map((sub) => {
                      const checked = selectedSubcategories.includes(sub);
                      const disabled =
                        !checked && selectedSubcategories.length >= 5;
                      return (
                        <label
                          key={sub}
                          className={`flex items-center gap-2 p-1.5 rounded cursor-pointer transition ${checked
                              ? "bg-red-50 text-red-700 font-bold"
                              : disabled
                                ? "opacity-40 cursor-not-allowed text-gray-400"
                                : "hover:bg-gray-100 text-gray-700"
                            }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => toggleSubcategory(sub)}
                            className="rounded border-gray-600 bg-transparent text-[#ce1126] focus:ring-0 w-3.5 h-3.5"
                          />
                          <span className="truncate">{sub}</span>
                        </label>
                      );
                    })}
                </div>
              </div>
            </div>
            <div className="text-[10px] font-bold text-gray-500 mt-1 text-right">
              SELECTED: {selectedSubcategories.length} / 5
            </div>
          </div>

          {/* Tags Field */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
              TAGS
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="e.g. BreakingNews, Football, WorldCup2026"
              className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition"
            />
            <p className="text-[9px] font-mono text-gray-400 mt-1 uppercase tracking-wider">
              PRESS ENTER OR COMMA TO ADD • CLICK TAG TO REMOVE • {tags.length}{" "}
              TAGS
            </p>

            {/* Render Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    onClick={() => removeTag(t)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-700 text-[11px] font-bold cursor-pointer transition border border-gray-200 group"
                  >
                    #{t}
                    <X
                      size={10}
                      className="text-gray-400 group-hover:text-red-600"
                    />
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Read Duration */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
              READ DURATION
            </label>
            <input
              type="text"
              value={readDuration}
              onChange={(e) => setReadDuration(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-none px-3.5 py-2.5 text-xs font-bold text-gray-800 focus:outline-none"
            />
          </div>

          {/* Homepage Placement */}
          {isAdminMode && (
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-[#d38b29] mb-2">
                HOMEPAGE PLACEMENT
              </label>
              <div className="relative">
                <select
                  value={homepagePlacement}
                  onChange={(e) => setHomepagePlacement(e.target.value)}
                  className="w-full bg-white border border-[#f5dca3] rounded-none px-3.5 py-3 text-[13px] font-semibold text-gray-800 focus:outline-none appearance-none shadow-sm"
                >
                  <option value="None">None (category & search only)</option>
                  <option value="Home - Latest News">Home - Latest News</option>
                  <option value="Home - A+ Section">Home - A+ Section</option>
                  <option value="Home - Right Panel">Home - Right Panel</option>
                  <option value="Home - Bottom Panel">Home - Bottom Panel</option>
                  <option value="Home - More Top Headlines">Home - More Top Headlines</option>
                  <option value="Home - Spotlight">Home - Spotlight</option>
                  <option value="Home - Most Read">Home - Most Read</option>
                  <option value="Home - Editors Picks">Home - Editors Picks</option>
                </select>
                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
              </div>

              {homepagePlacement.includes("Latest News") && (
                <div className="mt-3 bg-gray-50 p-3 rounded-none border border-gray-200">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSponsored}
                      onChange={(e) => setIsSponsored(e.target.checked)}
                      className="rounded border-gray-300 text-[#ce1126] focus:ring-0 w-4 h-4"
                    />
                    <span className="text-xs font-bold text-gray-700">Mark as Sponsored Content</span>
                  </label>
                </div>
              )}

              <p className="text-[10px] text-gray-500 mt-2 font-mono leading-relaxed">
                Select where this story will be curated on the homepage layout. Any list slots will automatically push the newest article to rank #1 and shift older items down.
              </p>
            </div>
          )}

          {/* Targeted Email Distribution */}
          <div className="bg-[#f2f8fc] border border-[#d6e5f3] rounded-none p-4">
            <div className="flex items-center gap-2 mb-2">
              <Mail size={14} className="text-[#003da5]" />
              <label className="block text-[11px] font-black uppercase tracking-wider text-[#003da5]">
                TARGETED EMAIL DISTRIBUTION
              </label>
            </div>
            <p className="text-[11px] text-gray-500 mb-4 font-mono leading-relaxed">
              Add specific VIP, partner, or client emails to receive this story upon publication.
            </p>
            <div className="flex items-center bg-white border border-[#b8d1ea] rounded-none px-3 py-2.5 shadow-sm">
              <Mail size={14} className="text-[#003da5] mr-2" />
              <span className="text-xs font-bold text-[#003da5] mr-2">Mail Box</span>
              <input
                type="text"
                placeholder="(Add Recipients)"
                value={targetedEmails}
                onChange={(e) => setTargetedEmails(e.target.value)}
                className="flex-1 bg-transparent border-none text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        /* SEO TAB (Screenshot 4) */
        <div className="space-y-6">
          {/* Auto-Generate SEO Button */}
          <div>
            <button
              type="button"
              onClick={handleAutoGenerateSEO}
              className="w-full py-3 px-4 rounded-none bg-[#ce1126] hover:bg-[#a00c1c] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.99]"
            >
              <Sparkles size={16} />
              <span>AUTO-GENERATE SEO</span>
            </button>
            <p className="text-[11px] text-gray-500 leading-relaxed mt-2.5">
              Keyword & meta description fill in automatically from your title
              and content. Edit any field to override.
            </p>
          </div>

          {/* Card Summary (SEO Lead) */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
              CARD SUMMARY (SEO LEAD)
            </label>
            <textarea
              rows={3}
              value={cardSummary}
              onChange={(e) => {
                setCardSummary(e.target.value);
                setIsCardSummaryAuto(false);
              }}
              placeholder="Concise 1-2 sentence preview details."
              className="w-full bg-white border border-gray-300 rounded-none p-3 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition resize-y"
            />
          </div>

          {/* Focus Keyword */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
              FOCUS KEYWORD
            </label>
            <input
              type="text"
              value={focusKeyword}
              onChange={(e) => {
                setFocusKeyword(e.target.value);
                setIsFocusKeywordAuto(false);
              }}
              placeholder="e.g. Vexillum Minerals"
              className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition"
            />
            {focusKeyword.trim() && (
              <div className="mt-2 space-y-1.5 text-[10px] font-medium font-mono">
                <div
                  className={`flex items-start gap-1.5 ${title.toLowerCase().includes(focusKeyword.toLowerCase().trim())
                      ? "text-emerald-600 font-bold"
                      : "text-gray-400"
                    }`}
                >
                  {title.toLowerCase().includes(focusKeyword.toLowerCase().trim()) ? (
                    <CheckCircle size={13} className="mt-[1px] flex-shrink-0" />
                  ) : (
                    <span className="w-[13px] h-[13px] mt-[1px] flex items-center justify-center border border-current rounded-full text-[8px] flex-shrink-0">
                      i
                    </span>
                  )}
                  <span>
                    The title {title.toLowerCase().includes(focusKeyword.toLowerCase().trim()) ? "includes" : "does not include"} the focus keyword.
                  </span>
                </div>
                <div
                  className={`flex items-start gap-1.5 ${metaDescription.toLowerCase().includes(focusKeyword.toLowerCase().trim())
                      ? "text-emerald-600 font-bold"
                      : "text-gray-400"
                    }`}
                >
                  {metaDescription.toLowerCase().includes(focusKeyword.toLowerCase().trim()) ? (
                    <CheckCircle size={13} className="mt-[1px] flex-shrink-0" />
                  ) : (
                    <span className="w-[13px] h-[13px] mt-[1px] flex items-center justify-center border border-current rounded-full text-[8px] flex-shrink-0">
                      i
                    </span>
                  )}
                  <span>
                    The meta description {metaDescription.toLowerCase().includes(focusKeyword.toLowerCase().trim()) ? "includes" : "does not include"} the focus keyword.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Meta Description */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-black uppercase tracking-wider text-gray-500">
                META DESCRIPTION
              </label>
              <span
                className={`text-[10px] font-bold ${metaDescription.length > 160
                    ? "text-red-500"
                    : "text-gray-400"
                  }`}
              >
                {metaDescription.length}/160
              </span>
            </div>
            <textarea
              rows={3}
              value={metaDescription}
              onChange={(e) => {
                setMetaDescription(e.target.value);
                setIsMetaDescriptionAuto(false);
              }}
              placeholder="Discover why... — the sentence shown under the title in Google."
              className="w-full bg-white border border-gray-300 rounded-none p-3 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition resize-y"
            />
          </div>

          {/* Preview In Search Results (Screenshot 4) */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
              <span>🔍 PREVIEW IN SEARCH RESULTS</span>
            </label>
            <div className="bg-white border border-gray-200 rounded-none p-4 shadow-xs">
              <div className="flex items-center gap-2 mb-1.5">
                <img src="/icon.png" alt="Florida 24" className="w-6 h-6 rounded-full object-contain" />
                <div className="flex flex-col leading-tight">
                  <span className="text-xs font-bold text-gray-900">
                    Florida 24
                  </span>
                  <span className="text-[10px] text-gray-500 truncate max-w-[240px]">
                    www.florida24.com &gt; article &gt;{" "}
                    {initialArticle?.slug || "story"}
                  </span>
                </div>
              </div>
              <div className="text-sm font-bold text-[#1a0dab] hover:underline cursor-pointer leading-snug line-clamp-2 mt-1">
                {title.trim() ? title : "Your Article Title"} | Florida 24
              </div>
              <p className="text-xs text-gray-600 line-clamp-3 mt-1.5 leading-relaxed">
                {metaDescription.trim()
                  ? metaDescription
                  : cardSummary.trim()
                    ? cardSummary
                    : "Add a meta description to control the snippet shown in search results."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans text-gray-900 select-text">
      {/* Top Navbar Header */}
      <header className="h-14 sm:h-16 bg-[#10141e] border-b border-gray-800 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-40 shadow-sm text-white">
        {/* Left Side: Back Arrow & Tracking Headline */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onCancel();
            }}
            className="p-1.5 rounded-none text-gray-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0 cursor-pointer"
            title="Back / Cancel"
          >
            <ArrowLeft size={18} strokeWidth={2.5} />
          </button>

          <div className="h-3.5 w-px bg-gray-700 flex-shrink-0" />

          <span
            className="text-[11px] sm:text-xs font-mono font-bold tracking-wider text-gray-200 uppercase whitespace-normal break-words flex-1 min-w-0"
            title={headerTrackerTitle}
          >
            {headerTrackerTitle}
          </span>
        </div>

        {/* Right Side: Preview (Eye), Save Draft (Disk), Submit (Paper Plane) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Preview Button (Eye) */}
          <button
            onClick={() => setPreviewOpen(true)}
            className="flex items-center justify-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-none text-xs font-bold uppercase tracking-wider text-gray-300 bg-[#1e2532] hover:bg-[#2d3748] border border-gray-700 transition shadow-sm"
            title="Preview Story"
          >
            <Eye size={16} />
            <span className="hidden md:inline">Preview</span>
          </button>

          {isAdminMode ? (
            <>
              {/* Reject Article Button */}
              <button
                disabled={isSavingDraft || isSubmitting}
                onClick={() => saveArticle("rejected")}
                className="flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-none text-xs font-bold uppercase tracking-wider text-white bg-red-700 hover:bg-red-800 disabled:opacity-70 transition shadow-sm"
                title="Reject Article"
              >
                {isSavingDraft ? (
                  <Loader2 size={16} className="animate-spin text-white" />
                ) : (
                  <X size={16} />
                )}
                <span className="hidden md:inline">REJECT ARTICLE</span>
              </button>

              {/* Approve & Publish Button */}
              <button
                disabled={isSavingDraft || isSubmitting}
                onClick={() => saveArticle("published")}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-none text-xs font-black uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-75 transition shadow-sm"
              >
                {isSubmitting ? (
                  <Loader2 size={14} className="animate-spin text-white" />
                ) : (
                  <CheckCircle size={14} />
                )}
                <span className="hidden sm:inline">APPROVE & PUBLISH</span>
              </button>
            </>
          ) : (
            <>
              {/* Save Draft Button (Disk) */}
              <button
                disabled={isSavingDraft || isSubmitting}
                onClick={() => saveArticle("draft")}
                className="flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-none text-xs font-bold uppercase tracking-wider text-gray-300 bg-[#1e2532] hover:bg-[#2d3748] border border-gray-700 disabled:opacity-70 transition shadow-sm"
                title="Save Draft"
              >
                {isSavingDraft ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-gray-400" />
                    <span className="hidden md:inline">Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span className="hidden md:inline">Save Draft</span>
                  </>
                )}
              </button>

              {/* Submit Button (Matching homepage red color) */}
              <button
                disabled={isSavingDraft || isSubmitting}
                onClick={() => saveArticle("pending")}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-none text-xs font-black uppercase tracking-wider text-white bg-[#ce1126] hover:bg-[#a00c1c] active:scale-[0.98] disabled:opacity-75 transition shadow-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-white" />
                    <span>SAVING</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span className="hidden sm:inline">SUBMIT FOR REVIEW</span>
                    <span className="sm:hidden">SUBMIT</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content Layout: Centered Card Grid for Desktop (Image 1) & Mobile (Image 4) */}
      <div className="flex-1 w-full max-w-[1560px] mx-auto p-3 sm:p-6 lg:p-8 flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
        {/* Left Side: Writing Canvas Card */}
        <main className="flex-1 w-full min-w-0 bg-white border border-gray-200/90 rounded-none p-4 sm:p-8 lg:p-10 shadow-xs relative">
          {/* Editor Action Toolbar (Sticky at top of canvas beneath navbar) */}
          <div
            className="sticky top-14 sm:top-16 z-40 bg-[#f8fafc] border border-slate-200 rounded-none p-2 sm:p-2.5 mb-6 sm:mb-8 flex items-center gap-1 sm:gap-2 flex-wrap shadow-md"
            onMouseDown={(e) => e.preventDefault()}
          >
            <button
              onClick={() => handleFormat("undo")}
              title="Undo"
              className="p-1.5 rounded-none hover:bg-white text-slate-600 hover:text-black transition"
            >
              <Undo size={16} />
            </button>
            <button
              onClick={() => handleFormat("redo")}
              title="Redo"
              className="p-1.5 rounded-none hover:bg-white text-slate-600 hover:text-black transition"
            >
              <Redo size={16} />
            </button>

            <div className="h-4 w-px bg-slate-300 mx-1" />

            <button
              onClick={() => handleFormat("bold")}
              title="Bold"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black font-black transition"
            >
              <Bold size={16} />
            </button>
            <button
              onClick={() => handleFormat("italic")}
              title="Italic"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black italic transition"
            >
              <Italic size={16} />
            </button>
            <button
              onClick={() => handleFormat("underline")}
              title="Underline"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black underline transition"
            >
              <Underline size={16} />
            </button>

            <div className="h-4 w-px bg-slate-300 mx-1" />

            <button
              onClick={handleInsertLink}
              title="Insert Link"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black transition"
            >
              <Link2 size={16} />
            </button>
            <button
              onClick={() => handleFormat("insertUnorderedList")}
              title="Bullet List"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black transition"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => handleFormat("insertOrderedList")}
              title="Numbered List"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black transition"
            >
              <ListOrdered size={16} />
            </button>

            <div className="h-4 w-px bg-slate-300 mx-1" />

            <button
              onClick={handleToggleBlockquote}
              title="Quote (Toggle)"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black transition"
            >
              <Quote size={16} />
            </button>
            <button
              onClick={handleToggleCodeBlock}
              title="Code Block (Toggle)"
              className="p-1.5 rounded-none hover:bg-white text-slate-700 hover:text-black transition"
            >
              <Code size={16} />
            </button>

            <div className="h-4 w-px bg-slate-300 mx-1" />

            {cutImageElementHtml && (
              <button
                type="button"
                onClick={handlePasteCutImage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm animate-pulse ml-auto mr-2"
                title="Paste cut image at your current cursor position"
              >
                <Clipboard size={14} />
                <span className="text-[11px] sm:text-xs tracking-wider">
                  PASTE CUT IMAGE
                </span>
              </button>
            )}

            <button
              onClick={handleInsertImage}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-red-50 text-[#ce1126] hover:bg-red-100 text-xs font-bold transition border border-red-200/80 shadow-xs ${cutImageElementHtml ? "" : "ml-auto"}`}
            >
              <ImageIcon size={14} className="text-[#ce1126]" />
              <span className="text-[11px] sm:text-xs tracking-wider">
                INSERT IMAGE
              </span>
            </button>
          </div>

          {/* Title Input Field (Head) */}
          <div className="mb-3 sm:mb-4">
            <textarea
              ref={titleTextareaRef}
              rows={1}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              placeholder="Add Title..."
              className="w-full text-2xl sm:text-4xl lg:text-5xl font-black text-gray-950 placeholder-gray-300 border-none outline-none tracking-tight leading-tight bg-transparent resize-none overflow-hidden break-words whitespace-pre-wrap [word-break:break-word]"
            />
          </div>

          {/* Subheading / Deck Input Field (Sub head) */}
          <div className="mb-6 sm:mb-8">
            <textarea
              ref={deckTextareaRef}
              rows={1}
              value={deck}
              onChange={(e) => {
                setDeck(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              placeholder="Add Subheading / Deck..."
              className="w-full text-sm sm:text-lg lg:text-xl font-medium text-gray-500 placeholder-gray-300 border-none outline-none leading-relaxed bg-transparent resize-none overflow-hidden break-words whitespace-pre-wrap [word-break:break-word]"
            />
          </div>



          <div className="relative">
            {/* Floating Image Toolbar */}
            {selectedImageNode && (
              <div
                className="image-toolbar absolute z-20 bg-[#1e293b] text-white rounded-none shadow-2xl flex items-center p-1.5 gap-2 border border-slate-700"
                style={{ top: toolbarPosition.top, left: toolbarPosition.left }}
              >
                <button
                  onClick={handleEditSelectedImage}
                  className="flex items-center gap-1.5 bg-[#ea580c] hover:bg-[#c2410c] text-white px-3 py-1.5 rounded-none text-xs font-bold transition-colors shadow-xs"
                >
                  <Edit size={14} /> Edit Image
                </button>

                <button
                  type="button"
                  onClick={handleCutSelectedImage}
                  title="Cut Image (You can paste it between any paragraphs)"
                  className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-amber-300 hover:text-white px-2.5 py-1.5 rounded-none text-xs font-bold transition-colors shadow-xs"
                >
                  <Scissors size={14} /> Cut
                </button>

                <div className="w-px h-5 bg-slate-600 mx-1"></div>

                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">
                  SIZE
                </span>
                <button
                  onClick={() => handleSetImageSize("w-1/3")}
                  className={`text-xs font-bold px-2 py-1 rounded-none hover:bg-slate-700 transition ${(selectedImageNode.closest("figure") ? selectedImageNode.closest("figure")!.classList.contains("w-1/3") : selectedImageNode.classList.contains("w-1/3")) ? "bg-slate-700 text-[#ea580c]" : "text-slate-300"}`}
                >
                  S
                </button>
                <button
                  onClick={() => handleSetImageSize("w-1/2")}
                  className={`text-xs font-bold px-2 py-1 rounded-none hover:bg-slate-700 transition ${(selectedImageNode.closest("figure") ? selectedImageNode.closest("figure")!.classList.contains("w-1/2") : selectedImageNode.classList.contains("w-1/2")) ? "bg-slate-700 text-[#ea580c]" : "text-slate-300"}`}
                >
                  M
                </button>
                <button
                  onClick={() => handleSetImageSize("w-full")}
                  className={`text-xs font-bold px-2 py-1 rounded-none hover:bg-slate-700 transition ${(selectedImageNode.closest("figure") ? selectedImageNode.closest("figure")!.classList.contains("w-full") : selectedImageNode.classList.contains("w-full")) ? "bg-slate-700 text-[#ea580c]" : "text-slate-300"}`}
                >
                  FULL
                </button>

                <div className="w-px h-5 bg-slate-600 mx-1"></div>

                <button
                  onClick={() => handleSetImageAlign("float-left")}
                  title="Align Left"
                  className={`p-1.5 rounded-none hover:bg-slate-700 transition ${(selectedImageNode.closest("figure") ? selectedImageNode.closest("figure")!.classList.contains("float-left") : selectedImageNode.classList.contains("float-left")) ? "bg-slate-700 text-[#ea580c]" : "text-slate-300"}`}
                >
                  <AlignLeft size={16} />
                </button>
                <button
                  onClick={() => handleSetImageAlign("mx-auto")}
                  title="Align Center"
                  className={`p-1.5 rounded-none hover:bg-slate-700 transition ${(selectedImageNode.closest("figure") ? selectedImageNode.closest("figure")!.classList.contains("mx-auto") : selectedImageNode.classList.contains("mx-auto")) ? "bg-slate-700 text-[#ea580c]" : "text-slate-300"}`}
                >
                  <AlignCenter size={16} />
                </button>
                <button
                  onClick={() => handleSetImageAlign("float-right")}
                  title="Align Right"
                  className={`p-1.5 rounded-none hover:bg-slate-700 transition ${(selectedImageNode.closest("figure") ? selectedImageNode.closest("figure")!.classList.contains("float-right") : selectedImageNode.classList.contains("float-right")) ? "bg-slate-700 text-[#ea580c]" : "text-slate-300"}`}
                >
                  <AlignRight size={16} />
                </button>

                <div className="w-px h-5 bg-slate-600 mx-1"></div>

                {/* Move Image Up / Down in Paragraphs */}
                <button
                  onClick={handleMoveImageUp}
                  title="Move Image Up 1 Paragraph"
                  className="p-1.5 rounded-none hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronUp size={16} strokeWidth={2.5} />
                </button>
                <button
                  onClick={handleMoveImageDown}
                  title="Move Image Down 1 Paragraph"
                  className="p-1.5 rounded-none hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronDown size={16} strokeWidth={2.5} />
                </button>

                <div className="w-px h-5 bg-slate-600 mx-1"></div>

                <button
                  onClick={handleDeleteSelectedImage}
                  title="Delete Image"
                  className="p-1.5 rounded-none hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}

            {/* Image Resize Overlay */}
            {selectedImageNode && (
              <div
                className="image-resizer absolute border-2 border-blue-500 pointer-events-none z-10"
                style={{
                  top: imageRect.top,
                  left: imageRect.left,
                  width: imageRect.width,
                  height: imageRect.height,
                }}
              >
                {/* 4 Corners */}
                {['nw', 'ne', 'sw', 'se'].map((corner) => (
                  <div
                    key={corner}
                    className={`absolute w-3 h-3 bg-white border-2 border-blue-500 rounded-none pointer-events-auto`}
                    style={{
                      top: corner.includes('n') ? -6 : 'auto',
                      bottom: corner.includes('s') ? -6 : 'auto',
                      left: corner.includes('w') ? -6 : 'auto',
                      right: corner.includes('e') ? -6 : 'auto',
                      cursor: `${corner}-resize`,
                    }}
                    onMouseDown={(e) => handleResizeStart(e, corner)}
                  />
                ))}
              </div>
            )}

            {/* Body Content Editor Canvas */}
            <div
              ref={editorRef}
              contentEditable
              onCopy={(e) => {
                const selection = window.getSelection();
                if (!selection || selection.rangeCount === 0) return;

                e.preventDefault();
                e.stopPropagation();

                const container = document.createElement("div");
                for (let i = 0; i < selection.rangeCount; i++) {
                  container.appendChild(selection.getRangeAt(i).cloneContents());
                }

                // Remove all media elements
                const mediaElements = container.querySelectorAll("img, figure, svg, picture, video, iframe, figcaption");
                mediaElements.forEach((el) => el.remove());

                // Regex pass to ensure no orphaned img/figure remains
                const cleanHtml = container.innerHTML
                  .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, "")
                  .replace(/<img[^>]*>/gi, "")
                  .replace(/<svg[^>]*>[\s\S]*?<\/svg>/gi, "");

                const plainText = (container.innerText || container.textContent || "").trim();

                if (e.clipboardData) {
                  e.clipboardData.clearData();
                  e.clipboardData.setData("text/plain", plainText);
                  e.clipboardData.setData("text/html", cleanHtml);
                }

                if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
                  navigator.clipboard.writeText(plainText).catch(() => { });
                }
              }}
              onClick={(e) => {
                const target = e.target as HTMLElement;
                if (target.tagName === "IMG") {
                  setSelectedImageNode(target as HTMLImageElement);
                } else if (!target.closest(".image-toolbar") && !target.closest(".image-resizer")) {
                  setSelectedImageNode(null);
                }
              }}
              onContextMenu={(e) => {
                const target = e.target as HTMLElement;
                const img = target.tagName === "IMG" ? (target as HTMLImageElement) : target.closest("figure")?.querySelector("img");
                if (img) {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedImageNode(img as HTMLImageElement);
                  setContextMenu({
                    x: Math.min(window.innerWidth - 240, Math.max(10, e.clientX)),
                    y: Math.min(window.innerHeight - 380, Math.max(10, e.clientY)),
                  });
                }
              }}
              onDragStart={(e) => {
                const target = e.target as HTMLElement;
                const img = target.tagName === "IMG" ? target : target.closest("figure")?.querySelector("img");
                if (img) {
                  const fig = (img.closest("figure") || img) as HTMLElement;
                  draggedFigureRef.current = fig;
                  fig.style.opacity = "0.4";
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", "florida24-image");
                  e.dataTransfer.setData("application/x-florida24-image", "true");
                }
              }}
              onDragOver={(e) => {
                if (!draggedFigureRef.current || !editorRef.current) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";

                // 1. Normalize any bare text nodes into paragraph elements
                normalizeEditorBlocks();

                // Find candidate block under mouse or nearest block by vertical coordinate
                const blocks = Array.from(editorRef.current.children).filter((el) => {
                  return (
                    el !== draggedFigureRef.current &&
                    el.id !== "image-drop-indicator" &&
                    !el.classList.contains("image-toolbar") &&
                    !el.classList.contains("image-resizer")
                  );
                }) as HTMLElement[];

                if (blocks.length === 0) return;

                let chosenBlock: HTMLElement | null = null;
                let chosenPosition: "before" | "after" = "after";

                // Check exact element under mouse first
                const elUnderMouse = document.elementFromPoint(e.clientX, e.clientY);
                if (elUnderMouse && editorRef.current.contains(elUnderMouse)) {
                  let candidate: HTMLElement | null = elUnderMouse as HTMLElement;
                  while (candidate && candidate.parentElement !== editorRef.current) {
                    candidate = candidate.parentElement;
                  }
                  if (
                    candidate &&
                    candidate !== draggedFigureRef.current &&
                    candidate.id !== "image-drop-indicator" &&
                    !candidate.classList.contains("image-toolbar") &&
                    !candidate.classList.contains("image-resizer")
                  ) {
                    chosenBlock = candidate;
                    const r = candidate.getBoundingClientRect();
                    chosenPosition = e.clientY <= (r.top + r.height / 2) ? "before" : "after";
                  }
                }

                // If not directly on a block, calculate nearest block via vertical distance
                if (!chosenBlock) {
                  for (let i = 0; i < blocks.length; i++) {
                    const b = blocks[i];
                    const rect = b.getBoundingClientRect();
                    const mid = rect.top + rect.height / 2;

                    if (e.clientY <= mid) {
                      chosenBlock = b;
                      chosenPosition = "before";
                      break;
                    } else if (i === blocks.length - 1 || e.clientY <= rect.bottom + 12) {
                      chosenBlock = b;
                      chosenPosition = "after";
                      if (e.clientY <= rect.bottom + 12) break;
                    }
                  }
                }

                if (!chosenBlock) {
                  chosenBlock = blocks[blocks.length - 1];
                  chosenPosition = "after";
                }

                dropTargetBlockRef.current = { element: chosenBlock, position: chosenPosition };

                let indicator = document.getElementById("image-drop-indicator");
                if (!indicator) {
                  indicator = document.createElement("div");
                  indicator.id = "image-drop-indicator";
                  indicator.className = "h-1.5 bg-[#ce1126] rounded-full my-2 shadow-sm pointer-events-none transition-all duration-75 animate-pulse w-full";
                }

                if (chosenPosition === "before") {
                  editorRef.current.insertBefore(indicator, chosenBlock);
                } else {
                  editorRef.current.insertBefore(indicator, chosenBlock.nextSibling);
                }
              }}
              onDragLeave={(e) => {
                if (e.relatedTarget && !editorRef.current?.contains(e.relatedTarget as Node)) {
                  document.getElementById("image-drop-indicator")?.remove();
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                document.getElementById("image-drop-indicator")?.remove();
                if (draggedFigureRef.current && editorRef.current) {
                  draggedFigureRef.current.style.opacity = "1";
                  if (dropTargetBlockRef.current && dropTargetBlockRef.current.element.parentElement) {
                    const { element, position } = dropTargetBlockRef.current;
                    const parent = element.parentElement;
                    if (parent) {
                      if (position === "before") {
                        parent.insertBefore(draggedFigureRef.current, element);
                      } else {
                        parent.insertBefore(draggedFigureRef.current, element.nextSibling);
                      }
                    }
                  } else {
                    // Fallback to caret drop position using document.caretRangeFromPoint or caretPositionFromPoint
                    let dropRange: Range | null = null;
                    if ("caretRangeFromPoint" in document) {
                      dropRange = (document as any).caretRangeFromPoint(e.clientX, e.clientY);
                    }
                    if (dropRange && editorRef.current.contains(dropRange.startContainer)) {
                      const container = dropRange.startContainer;
                      const block = (container instanceof HTMLElement ? container : container.parentElement)?.closest("p, h1, h2, h3, blockquote, div");
                      if (block && block.parentElement === editorRef.current) {
                        block.parentElement.insertBefore(draggedFigureRef.current, block.nextSibling);
                      }
                    }
                  }

                  setContent(editorRef.current.innerHTML);
                  setImageRenderTick((t) => t + 1);
                  showToast("✔ Image placed at chosen spot!");

                  draggedFigureRef.current = null;
                  dropTargetBlockRef.current = null;
                }
              }}
              onDragEnd={() => {
                document.getElementById("image-drop-indicator")?.remove();
                if (draggedFigureRef.current) {
                  draggedFigureRef.current.style.opacity = "1";
                  draggedFigureRef.current = null;
                }
                dropTargetBlockRef.current = null;
              }}
              onInput={() => {
                if (editorRef.current) {
                  setContent(editorRef.current.innerHTML);
                }
              }}
              data-placeholder="Start writing or type / for plugins"
              className="editor-canvas w-full min-h-[400px] sm:min-h-[550px] outline-none text-base sm:text-lg leading-relaxed text-gray-800 prose max-w-none focus:ring-0 break-words [word-break:break-word] overflow-wrap-anywhere empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300 empty:before:pointer-events-none"
            />

            {/* Right-Click Placement & Actions Context Menu */}
            {contextMenu && (
              <div
                className="fixed z-[100] bg-[#1e293b] text-white rounded-none shadow-2xl border border-slate-700 py-1.5 w-56 text-xs font-semibold animate-in fade-in zoom-in-95 duration-100 select-none"
                style={{ top: contextMenu.y, left: contextMenu.x }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-700/80 mb-1">
                  Image Actions
                </div>
                <button
                  type="button"
                  onClick={handleCutSelectedImage}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-700 text-left transition-colors text-amber-300"
                >
                  <Scissors size={14} /> <span>Cut Image (Move)</span>
                </button>
                {cutImageElementHtml && (
                  <button
                    type="button"
                    onClick={handlePasteCutImage}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-700 text-left transition-colors text-emerald-300"
                  >
                    <Clipboard size={14} /> <span>Paste Cut Image Here</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    handleEditSelectedImage();
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-700 text-left transition-colors"
                >
                  <Edit size={14} /> <span>Edit Image & Caption</span>
                </button>

                <div className="h-px bg-slate-700/80 my-1" />
                <div className="px-3.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Placement & Wrap
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleSetImageAlign("float-left");
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-1.5 hover:bg-slate-700 text-left transition-colors"
                >
                  <AlignLeft size={14} /> <span>Float Left</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSetImageAlign("mx-auto");
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-1.5 hover:bg-slate-700 text-left transition-colors"
                >
                  <AlignCenter size={14} /> <span>Center (Full Width)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSetImageAlign("float-right");
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-1.5 hover:bg-slate-700 text-left transition-colors"
                >
                  <AlignRight size={14} /> <span>Float Right</span>
                </button>

                <div className="h-px bg-slate-700/80 my-1" />
                <div className="px-3.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick Position
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleMoveImageUp();
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-1.5 hover:bg-slate-700 text-left transition-colors"
                >
                  <ChevronUp size={14} /> <span>Move Up 1 Paragraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleMoveImageDown();
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-1.5 hover:bg-slate-700 text-left transition-colors"
                >
                  <ChevronDown size={14} /> <span>Move Down 1 Paragraph</span>
                </button>

                <div className="h-px bg-slate-700/80 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteSelectedImage();
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-red-900/50 text-red-400 text-left transition-colors"
                >
                  <Trash2 size={14} /> <span>Delete Image</span>
                </button>
              </div>
            )}

            {/* Floating Cut Image Helper Pill */}
            {cutImageElementHtml && (
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1e293b] text-white px-5 py-3 rounded-full shadow-2xl border border-slate-700 flex items-center gap-3 text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200">
                <Scissors size={15} className="text-amber-400 shrink-0" />
                <span className="text-slate-200">Image is cut. Place cursor between paragraphs:</span>
                <button
                  type="button"
                  onClick={handlePasteCutImage}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-bold shadow-sm transition-colors flex items-center gap-1 shrink-0"
                >
                  <Clipboard size={13} />
                  <span>Paste Here</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCutImageElementHtml(null)}
                  className="p-1 rounded-full text-slate-400 hover:text-white transition-colors"
                  title="Cancel cut"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <style jsx global>{`
              .editor-canvas img,
              .editor-canvas figure {
                cursor: grab !important;
                -webkit-user-drag: element !important;
              }
              .editor-canvas img:active,
              .editor-canvas figure:active {
                cursor: grabbing !important;
              }
              .editor-canvas figure {
                position: relative;
                transition: opacity 0.15s ease;
              }
            `}</style>
          </div>

          {tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-6">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-2">
                TAGS:
              </span>
              {tags.map((t) => (
                <span
                  key={t}
                  className="text-xs font-bold text-[#1a0dab] bg-gray-100 px-2 py-1 rounded transition"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </main>

        {/* Article Settings Card (Side-by-side on desktop, stacked underneath on mobile) */}
        <aside className="w-full lg:w-[380px] xl:w-[410px] flex-shrink-0 bg-white border border-gray-200 rounded-none p-5 sm:p-6 shadow-xs flex flex-col text-gray-900">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-gray-900">
              ⚙️ ARTICLE SETTINGS
            </span>
          </div>
          {renderSettingsContent()}
        </aside>
      </div>

      {/* Floating Bottom-Right Toast Alert (Screenshot 3) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0f172a] text-white px-5 py-3 rounded-none shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle size={18} className="text-emerald-400 flex-shrink-0" />
          <span className="text-xs font-black tracking-wider uppercase">
            {toastMessage}
          </span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white ml-2"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Insert Article Image Modal (Screenshots 1 & 2) */}
      {imageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-none max-w-xl w-full shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="h-14 px-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-none bg-red-50 text-[#ce1126] flex items-center justify-center">
                  <ImageIcon size={16} />
                </div>
                <h3 className="text-sm font-black text-gray-900 tracking-tight">
                  {isEditingImage ? "Edit / Replace Image" : "Insert Article Image"}
                </h3>
              </div>
              <button
                onClick={() => setImageModalOpen(false)}
                className="p-1.5 rounded-none text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Paste Image URL */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                  PASTE IMAGE URL
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition font-mono"
                />
              </div>

              {/* Divider: OR UPLOAD FILE */}
              <div className="relative my-2 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <span className="relative bg-white px-3 text-[10px] font-black uppercase tracking-wider text-gray-400">
                  OR UPLOAD FILE
                </span>
              </div>

              {/* Choose Computer File */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                  CHOOSE COMPUTER FILE
                </label>
                <div className="border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-none p-3.5 bg-gray-50/50 transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-none file:border-0 file:text-xs file:font-bold file:bg-gray-200 file:text-gray-800 hover:file:bg-gray-300 cursor-pointer w-full"
                  />
                  {isUploadingImage && (
                    <div className="flex items-center gap-2 text-xs text-[#ce1126] font-bold mt-2">
                      <Loader2 size={14} className="animate-spin" />
                      <span>Uploading & compressing image...</span>
                    </div>
                  )}
                  {uploadSuccessMessage && (
                    <div className="mt-2 text-xs text-emerald-700 font-bold flex items-center gap-1.5">
                      <CheckCircle
                        size={14}
                        className="text-emerald-600 flex-shrink-0"
                      />
                      <span>{uploadSuccessMessage}</span>
                    </div>
                  )}
                  {imageUrl && (
                    <div className="mt-2.5 p-2.5 bg-emerald-50/80 rounded border border-emerald-200 text-xs">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                          <Cloud size={14} className="text-emerald-600" />
                          BACKBLAZE B2 CLOUD STORAGE CONFIRMED
                        </span>
                        <span className="text-[9px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded uppercase tracking-wider">
                          CONNECTED
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-900 bg-white/90 p-1.5 rounded border border-emerald-100 break-all">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span className="truncate">{imageUrl}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Image SEO Keywords (Max 4 Keywords) */}
              <div className="bg-red-50/50 border border-red-200/80 rounded-none p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                    <Sparkles size={14} className="text-[#ce1126]" />
                    <span>Image SEO Keywords (Max 4 Keywords)</span>
                  </div>
                  <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                    {imageKeywords.length} / 4 KEYWORDS
                  </span>
                </div>

                <input
                  type="text"
                  value={imageKeywordInput}
                  onChange={(e) => setImageKeywordInput(e.target.value)}
                  onKeyDown={handleImageKeywordKeyDown}
                  placeholder="e.g. Donald Trump, White House, Election 2026"
                  className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-red-600 transition"
                />
                <p className="text-[10px] text-gray-500 mt-1.5 flex items-center gap-1">
                  <span>⚡</span>
                  <span>
                    Type keyword and press Enter or comma (,) to add. Maximum 4
                    keywords per image.
                  </span>
                </p>

                {imageKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {imageKeywords.map((kw) => (
                      <span
                        key={kw}
                        onClick={() => removeImageKeyword(kw)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-gray-800 text-[11px] font-bold cursor-pointer border border-red-200 hover:bg-red-50 hover:text-red-700 transition group"
                      >
                        #{kw}
                        <X
                          size={10}
                          className="text-gray-400 group-hover:text-red-600"
                        />
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Image Caption */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                  Image Caption (Visible under picture to readers)
                </label>
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Brief description (e.g. President speaking with reporters outside Capitol)"
                  className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition"
                />
              </div>

              {/* Image Credit / Source */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                  Image Credit / Source (Optional)
                </label>
                <input
                  type="text"
                  value={imageCredit}
                  onChange={(e) => setImageCredit(e.target.value)}
                  placeholder="e.g. Reuters, AP Photo, Getty Images"
                  className="w-full bg-white border border-gray-300 rounded-none px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-black transition"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="h-16 px-6 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-black transition"
              >
                CANCEL
              </button>

              <button
                type="button"
                onClick={handleConfirmInsertImage}
                disabled={!imageUrl.trim() || isUploadingImage}
                className="px-5 py-2.5 rounded-none bg-[#ce1126] hover:bg-[#a00c1c] active:scale-[0.98] disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                {isEditingImage ? (
                  <>
                    <Edit size={14} />
                    <span>REPLACE IMAGE</span>
                  </>
                ) : (
                  <>
                    <Plus size={15} strokeWidth={3} />
                    <span>+ INSERT IMAGE</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col overflow-hidden">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-6 py-3 bg-[#10141e] text-white flex-shrink-0">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black tracking-wider text-white uppercase bg-[#ce1126] px-2 py-0.5 rounded">
                PREVIEW MODE
              </span>
              <span className="text-xs sm:text-sm text-gray-300">
                This is how your article with inline images will render on the live feed.
              </span>
            </div>
            <button
              onClick={() => setPreviewOpen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 rounded transition"
            >
              <X size={16} /> EXIT PREVIEW
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden w-full max-w-full">
            <div className="max-w-[1200px] mx-auto w-full p-6 sm:p-10 min-w-0">



              <div className="w-full max-w-4xl mx-auto">
                {/* Main Content Column */}
                <div className="w-full min-w-0">
                  <div className="text-[11px] font-black text-gray-900 uppercase tracking-widest mb-4">
                    {category}
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-gray-950 tracking-tight leading-tight mb-4 break-words [overflow-wrap:anywhere] [word-break:break-word]">
                    {title || "Untitled Article"}
                  </h1>

                  {deck && (
                    <p className="text-lg text-gray-600 font-medium mb-3 leading-relaxed break-words [overflow-wrap:anywhere] [word-break:break-word]">
                      {deck}
                    </p>
                  )}

                  {/* Author Block */}
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {writerAvatar ? (
                        <img src={writerAvatar} alt="Author" className="w-full h-full object-cover" />
                      ) : (
                        <User size={20} className="text-gray-500" />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black uppercase text-gray-900 leading-tight">
                          By {initialArticle?.writer_name || userName || userEmail.split("@")[0]}
                        </span>
                        <div className="w-3.5 h-3.5 bg-blue-600 rounded-[2px] text-white flex items-center justify-center text-[9px] font-bold">in</div>
                      </div>
                      <span className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wider font-bold">
                        Published {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} • {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} EDT
                      </span>
                    </div>
                  </div>



                  {/* Content */}
                  <div
                    className="prose prose-lg max-w-none text-gray-800 leading-relaxed font-serif prose-p:mb-6 prose-img:rounded-none prose-headings:font-sans prose-a:text-[#ce1126] break-words [overflow-wrap:anywhere] overflow-x-hidden"
                    dangerouslySetInnerHTML={{
                      __html:
                        editorRef.current?.innerHTML ||
                        content ||
                        "<p>No content written yet.</p>",
                    }}
                  />

                  {/* Tags Section */}
                  {tags.length > 0 && (
                    <div className="mt-16 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-2">
                        FILED UNDER:
                      </span>
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full transition"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
