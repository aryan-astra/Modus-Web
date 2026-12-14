import type { ReactNode } from "react";

function Attention() {
  const words = ["The", "fox", "ran", "until", "it", "tired"];
  return (
    <svg
      viewBox="0 0 420 160"
      role="img"
      aria-label="Illustrative attention weights from it to the other words, strongest for fox"
    >
      <rect width="420" height="160" fill="#eff4ff" rx="7" />
      <g
        fontFamily="Consolas,monospace"
        fontSize="10"
        fill="#345891"
        letterSpacing="1.2"
      >
        <text x="16" y="21">
          01 / SELF-ATTENTION
        </text>
        <text x="403" y="21" textAnchor="end">
          ILLUSTRATIVE
        </text>
      </g>
      {words.map((word, i) => {
        const x = 43 + i * 67;
        const weight = [0.03, 0.62, 0.14, 0.03, 0.1, 0.08][i];
        return (
          <g key={word}>
            <path
              d={
                i === 4
                  ? "M305 102c-38-50 53-50 12 0"
                  : `M311 102Q${(x + 311) / 2} ${-46 + 23 * i} ${x} 102`
              }
              stroke={i === 1 ? "#2254ed" : "#749be8"}
              strokeWidth={1 + weight * 6}
              fill="none"
            />
            <rect
              x={x - 27}
              width="54"
              height="24"
              y="100"
              rx="5"
              fill={i === 4 ? "#173eab" : i === 1 ? "#c4daff" : "white"}
            />
            <text
              x={x}
              y="116"
              fontSize="13"
              fontWeight="600"
              fill={i === 4 ? "white" : "#11254b"}
              textAnchor="middle"
            >
              {word}
            </text>
            <text
              x={x}
              y="142"
              fontFamily="monospace"
              fontSize="11"
              fill="#365184"
              textAnchor="middle"
            >
              {Math.round(weight * 100)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Flow({ labels }: { labels: string[] }) {
  return (
    <svg role="img" aria-label={labels.join(" to ")} viewBox="0 0 420 76">
      <path
        stroke="#5285d5"
        strokeWidth="1.8"
        strokeDasharray="3 2"
        d="M16 37H407"
      />
      {labels.map((label, i) => (
        <g key={label} transform={`translate(${i * 108},11)`}>
          <rect
            width="96"
            height="53"
            rx="5"
            fill={i === 1 ? "#184fb3" : "#e7f0ff"}
          />
          <text
            x="48"
            y="21"
            fontSize="12"
            textAnchor="middle"
            fontWeight="600"
            fill={i === 1 ? "white" : "#163766"}
          >
            {label.split("|")[0]}
          </text>
          <text
            x="48"
            y="38"
            fontSize="11"
            textAnchor="middle"
            fontFamily="monospace"
            fill={i === 1 ? "#e4ecff" : "#365584"}
          >
            {label.split("|")[1]}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Landscape() {
  return (
    <svg
      viewBox="0 0 510 177"
      role="img"
      aria-label="Three paths marked joy, craft and care meet beside a sunlit mountain"
    >
      <rect width="510" height="177" fill="#f5ecd9" />
      <circle cx="362" cy="68" r="50" fill="#e8955a" />
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${56 + i * 4} Q85 ${134 + i * 3} 198 ${74 + i * 2} T399 ${76 + i * 3} L510 ${25 + i * 5}`}
          fill="none"
          stroke="#9c6043"
          strokeWidth=".8"
          opacity=".56"
        />
      ))}
      <path
        d="M0 78 Q48 63 113 111T245 115T396 98T510 52V177H0Z"
        fill="#b96543"
      />
      <path
        d="M0 87 Q55 115 129 112T292 126Q347 118 391 108T510 75V177H0Z"
        fill="#603c32"
      />
      <path d="M0 107Q72 140 152 124T347 138T510 101V177H0Z" fill="#352b28" />
      <g fill="none" stroke="#ffe1b9" strokeWidth="1.7">
        <path d="M64 148Q180 124 324 133L362 112M222 148Q257 125 324 133M445 148Q412 128 324 133" />
        <circle cx="362" cy="112" r="3" fill="#ffe1b9" />
      </g>
      {["JOY", "CRAFT", "CARE"].map((label, i) => (
        <text
          key={label}
          x={[64, 222, 445][i]}
          y="163"
          textAnchor="middle"
          letterSpacing="2"
          fontSize="11"
          fill="#ffe1b9"
        >
          {label}
        </text>
      ))}
    </svg>
  );
}

function Poster() {
  return (
    <svg
      viewBox="0 0 420 142"
      role="img"
      aria-label="Campaign mockup for a café showing two coffee posters in portrait and landscape formats"
    >
      <rect width="420" height="142" rx="4" fill="#e5edfc" />
      <rect x="14" y="12" width="95" height="118" fill="#1742b8" />
      <path
        d="M31 37H83V50Q83 73 57 73T31 50ZM82 41H88C103 41 100 58 82 58"
        stroke="#fff3c8"
        strokeWidth="4"
        fill="#fff3c8"
      />
      <ellipse
        cx="57"
        cy="37"
        rx="26"
        ry="7"
        fill="#201c28"
        stroke="#fff3c8"
        strokeWidth="3"
      />
      <text
        x="61"
        y="102"
        textAnchor="middle"
        fontSize="21"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        fill="white"
      >
        Daybreak
      </text>
      <text
        x="61"
        y="118"
        textAnchor="middle"
        fontSize="7.5"
        fill="white"
        letterSpacing="1"
      >
        OPEN AT SIX
      </text>
      <rect x="121" y="12" width="164" height="118" fill="#ffc992" />
      <circle cx="239" cy="57" r="34" fill="#f45c35" />
      <path d="M121 86Q155 68 210 88T285 74V130H121Z" fill="#203779" />
      <text
        x="133"
        y="42"
        fill="#282238"
        fontSize="28"
        fontWeight="750"
        letterSpacing="-1.3"
      >
        Morning
      </text>
      <text
        x="133"
        y="69"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        fill="#282238"
        fontSize="28"
      >
        ritual.
      </text>
      <text x="135" y="116" fontSize="10" fill="white" letterSpacing="1">
        DAYBREAK / 06:00
      </text>
      <g fill="#1b3d79" fontFamily="monospace" fontSize="11">
        <text x="298" y="33">
          ART DIRECTION
        </text>
        <text x="298" y="55">
          Flat shapes
        </text>
        <text x="298" y="70">
          Dawn light
        </text>
        <text x="298" y="85">
          Two crops
        </text>
        {["#1742b8", "#ffc992", "#f45c35", "#282238"].map((color, i) => (
          <rect
            key={color}
            x={298 + i * 27}
            width="22"
            y="101"
            height="16"
            rx="2"
            fill={color}
          />
        ))}
      </g>
    </svg>
  );
}

type Sample = { title: string; turns: ReactNode[] };
export const samples = {
  Digest: {
    title: "Attention Is All You Need",
    turns: [
      "What changed with the Transformer?",
      <>
        Vaswani and colleagues gave each token a direct way to draw on other
        tokens. In the encoder, every position can do this in parallel. Position
        information keeps track of word order.
      </>,
      "Can you show me what one attention head might do?",
      <>
        Take the word “it” below. Its query scores each word’s key. A softmax
        turns those scores into weights. Here the largest share goes to “fox”.
        <Attention />
        <div className="paper-equation">
          Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V
        </div>
        Each weight scales a value vector. The sum gives this position a new
        representation. Different heads can learn different patterns.
      </>,
      "Where does that fit in a translation model?",
      <>
        <Flow
          labels={[
            "Source|tokens",
            "Encoder|6 layers",
            "Decoder|6 layers",
            "Next token|prediction",
          ]}
        />
        The decoder reads the encoder’s output and the target words so far. A
        mask keeps future words hidden during training.
        <span className="paper-source">
          Vaswani et al. · 2017 · arXiv 1706.03762
        </span>
      </>,
    ],
  },
  Folio: {
    title: "What makes a life meaningful?",
    turns: [
      "I keep waiting to find a purpose. What if I never do?",
      <>
        Try a smaller question. Which part of last Tuesday would you willingly
        live twice? It might be the walk to the bakery or the half hour you
        spent helping a friend fix a bike.
        <Landscape />
        On that walk you felt joy. At the workbench you practised a craft and
        took care of someone. Those three paths can meet in a very ordinary
        afternoon.
      </>,
      "How do I know which of those moments matters?",
      <>
        Look for what you miss when it disappears. A week without the bike ride
        may tell you whether it was the road, the tinkering, or the company you
        loved.
        <blockquote>
          What did I make time for when nobody was keeping score?
        </blockquote>
      </>,
      "Give me a way to start tomorrow.",
      "Leave twenty minutes free. Spend them on one thing you want to return to. Write down what you noticed, then decide whether to do it again.",
    ],
  },
  Blueprint: {
    title: "A startup for the corner café",
    turns: [
      "How would I start a business making posters for cafés?",
      <>
        <strong>Week 1 · Find a repeat customer.</strong> Ask five owners about
        their last promotion. Offer a counter sign and a social post. Who orders
        twice?
      </>,
      "Show me an image generation brief for the first campaign.",
      <>
        A cobalt cup at sunrise, flat shapes, deep shadows, apricot sky. Keep
        space for type. Add the verified name and hours after generation.
        <Poster />
      </>,
      "What should the first technical version look like?",
      <>
        <Flow
          labels={[
            "Brief|POST /jobs",
            "Queue|job_id",
            "Renderer|SVG + art",
            "Proof|PNG / PDF",
          ]}
        />
        Save the brief in SQLite. A worker generates art, fits two templates and
        stores a private proof. Reuse the job ID on retries.
      </>,
      "When do I build the full editor?",
      <>
        <strong>Week 2 · Test repeat orders.</strong> Count edits, cost per
        design and reorders. Automate the edits that keep coming up.
      </>,
    ],
  },
} satisfies Record<string, Sample>;
