import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MessageCircle, TriangleAlert } from "lucide-react";
import HiveButton from "./HiveButton";
import ButtonSpinner from "./ButtonSpinner";
import { startConversation } from "../services/mockApi";
import Tag from "./Tag";
import { getAvatarById } from "../data/avatars";
import { formatPesoWhole } from "../utils/formatters";
import { playButtonSound } from "../utils/buttonSound";

const secondaryButtonClass =
  "flex h-12 w-full items-center justify-center rounded-xl border border-[#D3AF85] px-5 text-center font-manrope text-sm font-bold text-[#423738] transition-colors hover:bg-[#FFF3D0] hover:text-[#8E5915]";

// One person in the Beestie Hub.  beestie = one item from mockBeesties.js
export default function BeestieCard({ beestie }) {
  const navigate = useNavigate();
  const [isOpening, setIsOpening] = useState(false);
  const [messageError, setMessageError] = useState("");

  const avatar = getAvatarById(beestie.avatarId);
  const nameId = `beestie-name-${beestie.id}`;
  const isSharer = beestie.status === "Sharer";

  async function handleMessage() {
    if (isOpening) return;
    playButtonSound();
    setIsOpening(true);
    setMessageError("");

    try {
      // BACKEND PLACEHOLDER: startConversation (services/mockApi.js) should
      // find or create the conversation with this Beestie.
      await startConversation({ otherUserId: beestie.userId });

      navigate("/messages", {
        state: {
          beestie: {
            userId: beestie.userId,
            displayName: beestie.displayName,
            role: beestie.status === "Sharer" ? "keeper" : "seeker",
            isVerified: beestie.isVerified,
            avatarKey: beestie.avatarId,
          },
        },
      });
    } catch {
      setMessageError("We couldn't open the chat. Please try again.");
      setIsOpening(false);
    }
  }

  return (
    <article
      aria-labelledby={nameId}
      className="flex w-full flex-col gap-3 rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] p-4 shadow-[0_8px_24px_rgba(66,55,56,0.08)]"
    >
      {/* Avatar, name, tags */}
      <div className="flex items-start gap-3">
        <img
          src={avatar.src}
          alt=""
          className="h-14 w-14 shrink-0 rounded-full border border-[#D3AF85]/50 bg-white object-cover"
        />

        <div className="min-w-0">
          <h2
            id={nameId}
            className="wrap-break-word font-barlow text-lg font-bold leading-snug text-[#1A141A]"
          >
            {beestie.displayName}
          </h2>
          <p className="break-all font-manrope text-xs text-[#5A5248]">
            @{beestie.username}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {isSharer && <Tag tone="honey">Has Sharer Room</Tag>}
        <Tag tone="beige">{beestie.sex}</Tag>
        {beestie.isVerified ? (
          <Tag tone="green">Verified</Tag>
        ) : (
          <Tag tone="red">
            <TriangleAlert size={12} aria-hidden="true" className="mr-1" />
            Unverified
          </Tag>
        )}
      </div>

      {/* Rent share and preference */}
      <div>
        <p className="font-barlow text-lg font-extrabold text-[#C46F00]">
          {formatPesoWhole(beestie.rentMin)} –{" "}
          {formatPesoWhole(beestie.rentMax)}{" "}
          <span className="font-manrope text-xs font-medium text-[#5A5248]">
            / mo share
          </span>
        </p>
        <p className="font-manrope text-xs text-[#5A5248]">
          Prefers: {beestie.preferredSex} roommate
        </p>
      </div>

      {/* Bio. React shows it as plain text, so script-like text stays harmless. */}
      <div className="rounded-xl border border-[#D3AF85]/30 bg-[#FFF9E8] p-3">
        {beestie.bio ? (
          <p className="whitespace-pre-line wrap-break-word font-manrope text-sm leading-6 text-[#423738]">
            {beestie.bio}
          </p>
        ) : (
          <p className="font-manrope text-sm italic text-[#8A7C76]">
            No bio yet.
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="mt-auto flex flex-col gap-2">
        <HiveButton
          type="button"
          onClick={handleMessage}
          marginTop={false}
          disabled={isOpening}
        >
          {isOpening ? (
            <>
              <ButtonSpinner />
              Opening chat...
            </>
          ) : (
            <>
              <MessageCircle size={18} aria-hidden="true" />
              Message Beestie
              <span className="sr-only"> {beestie.displayName}</span>
            </>
          )}
        </HiveButton>

        {messageError && (
          <p role="alert" className="font-manrope text-xs text-red-600">
            {messageError}
          </p>
        )}

        {isSharer && beestie.sharerListingId ? (
          <Link
            to={`/hives/${beestie.sharerListingId}`}
            onClick={playButtonSound}
            className={secondaryButtonClass}
          >
            View Their Sharer Room
          </Link>
        ) : (
          !isSharer && (
            <Link
              to="/hives"
              onClick={playButtonSound}
              className={secondaryButtonClass}
            >
              Browse Sharer Rooms in Budget
            </Link>
          )
        )}
      </div>
    </article>
  );
}
