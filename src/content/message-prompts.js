(() => {
  // Render the avatar prompt for one flagged link or per-link controls for several.
  const messagePromptStates = new WeakMap();

  function createAvatarNudge(anchor, onSelect, avatar) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `email-link-warning-avatar-nudge email-link-warning-avatar-nudge--${avatar.palette}`;
    button.dataset.emailLinkWarningUi = "true";
    button.dataset.avatarId = avatar.id;
    button.setAttribute(
      "aria-label",
      `${avatar.name} says this link may need a closer look. Select to check it together.`,
    );

    const avatarImage = EmailLinkWarningAvatars.createAvatar(
      avatar.id,
      "email-link-warning-avatar-illustration",
    );

    const bubble = document.createElement("span");
    bubble.className = "email-link-warning-avatar-bubble";
    const message = document.createElement("span");
    message.className = "email-link-warning-avatar-nudge-copy";
    message.textContent = "Oh! This link may need a closer look.";
    const action = document.createElement("span");
    action.className = "email-link-warning-avatar-nudge-action";
    action.textContent = "Let's check it together";
    bubble.append(message, action);

    button.append(avatarImage, bubble);
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onSelect(anchor);
    });

    const linkBlock = anchor.closest("p") || anchor;
    linkBlock.insertAdjacentElement("afterend", button);
    return button;
  }

  function createMultipleLinksNotice(messageBody, source, avatar, linkCount) {
    const notice = document.createElement("div");
    notice.className = `email-link-warning-multiple-links email-link-warning-multiple-links--${avatar.palette}`;
    notice.dataset.avatarId = avatar.id;
    notice.dataset.emailLinkWarningUi = "true";
    notice.setAttribute("role", "note");

    const avatarImage = EmailLinkWarningAvatars.createAvatar(
      avatar.id,
      "email-link-warning-multiple-links-avatar",
    );
    avatarImage.setAttribute("aria-hidden", "true");

    const bubble = document.createElement("p");
    bubble.className = "email-link-warning-multiple-links-copy";
    bubble.textContent = `Oh! This email has ${linkCount} links that may need a closer look. Select a warning below a link to learn why.`;
    notice.append(avatarImage, bubble);

    // Keep it at the start of the actual message text so it stays with that email when the demo reader switches messages.
    if (source === "demo-inbox") {
      const content = messageBody.querySelector(".message-body");
      (content || messageBody).prepend(notice);
    } else {
      messageBody.prepend(notice);
    }
    return notice;
  }

  function createPerLinkWarning(anchor, avatar, onSelect) {
    const button = document.createElement("button");
    const linkLabel = (anchor.textContent || anchor.getAttribute("aria-label") || "this link")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 80) || "this link";
    button.type = "button";
    button.className = `email-link-warning-link-action email-link-warning-link-action--${avatar.palette}`;
    button.dataset.emailLinkWarningUi = "true";
    button.textContent = "Why check this link?";
    button.setAttribute("aria-label", `Learn why ${linkLabel} may need a closer look`);
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onSelect(anchor);
    });
    anchor.insertAdjacentElement("afterend", button);
    return button;
  }

  function samePromptLinks(previousLinks, links) {
    return previousLinks.length === links.length && previousLinks.every((previous, index) =>
      previous.anchor === links[index] &&
      previous.href === links[index].href &&
      previous.text === links[index].textContent,
    );
  }

  // Keep one prompt per email. Multiple links get a static avatar notice and a separate control under each link.
  function renderMessageLinkPrompts(messageBody, source, flaggedLinks, avatarId, onSelect) {
    if (!messageBody || !["demo-inbox", "gmail", "outlook"].includes(source)) return;
    const avatar = EmailLinkWarningAvatars.list().find(
      (item) => item.id === EmailLinkWarningAvatars.normalizeId(avatarId),
    ) || EmailLinkWarningAvatars.list()[0];
    const previous = messagePromptStates.get(messageBody);
    if (
      previous && previous.source === source && previous.avatarId === avatar.id &&
      samePromptLinks(previous.links, flaggedLinks)
    ) return;

    previous?.nodes.forEach((node) => node.remove());
    const nodes = [];
    if (flaggedLinks.length === 1) {
      nodes.push(createAvatarNudge(flaggedLinks[0], onSelect, avatar));
    } else if (flaggedLinks.length > 1) {
      nodes.push(createMultipleLinksNotice(messageBody, source, avatar, flaggedLinks.length));
      flaggedLinks.forEach((anchor) => nodes.push(createPerLinkWarning(anchor, avatar, onSelect)));
    }

    messagePromptStates.set(messageBody, {
      source,
      avatarId: avatar.id,
      links: flaggedLinks.map((anchor) => ({
        anchor,
        href: anchor.href,
        text: anchor.textContent,
      })),
      nodes,
    });
  }

  globalThis.EmailLinkWarningMessagePrompts = {
    renderMessageLinkPrompts,
  };
})();
