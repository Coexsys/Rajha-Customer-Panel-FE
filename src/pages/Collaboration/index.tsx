import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  RichTextEditorComponent,
  Toolbar,
  Inject,
  HtmlEditor,
  Table,
  FormatPainter,
  PasteCleanup,
  QuickToolbar,
} from "@syncfusion/ej2-react-richtexteditor";
import { MentionComponent } from "@syncfusion/ej2-react-dropdowns";
import { Button, Space, Flex, message } from "antd";
import { GlobalContext } from "../../lib/context";
import { IconMessage, IconBan } from "@tabler/icons-react";
import Pusher from "pusher-js";
import request from "../../utils/request";
import { getAbbreviation } from "../../utils/function";
import moment from "moment";
import styles from "./styles.module.css";

interface CommentProps {
  author: string;
  content: string;
  datetime: string;
}

const CommentItem = ({ author, content, datetime }: CommentProps) => {
  return (
    <div className={styles.comment}>
      <div className={styles.commentHead}>
        <IconMessage size={16} />
        <p>
          <span className={styles.commentAuthor}>{author}</span> commented{" "}
          {moment(datetime).fromNow()}
        </p>
      </div>
      <div
        className={styles.commentBody}
        dangerouslySetInnerHTML={{ __html: content }}
      ></div>
    </div>
  );
};

const Collaboration = () => {
  const { currentProject, profile } = useContext(GlobalContext);
  const owners = [
    {
      id: 5,
      name: "Abc",
      email: "abc@verizon.com",
    },
    {
      id: 31,
      name: "Abcxxx",
      email: "abcxxx@gmail.com",
    },
    {
      id: 28,
      name: "Accountant",
      email: "acct@limbay.com",
    },
    {
      id: 4,
      name: "Admin",
      email: "admin@baesystems.com",
    },
    {
      id: 18,
      name: "Admin",
      email: "admin@verion.com",
    },
    {
      id: 24,
      name: "Admin",
      email: "admin@mammortensonfeds.com",
    },
    {
      id: 34,
      name: "Asdf",
      email: "asdf@asdfc.com",
    },
    {
      id: 8,
      name: "BOB SMITH",
      email: "bob@democorp.com",
    },
    {
      id: 20,
      name: "BOB YORKSON",
      email: "boby@democorp.com",
    },
    {
      id: 29,
      name: "Business Analyst",
      email: "bsa@limbay.com",
    },
    {
      id: 16,
      name: "DENNY FORTES",
      email: "denny@democorp.com",
    },
    {
      id: 19,
      name: "EXEP",
      email: "exep@verion.com",
    },
    {
      id: 26,
      name: "Frank Wang",
      email: "fw@limbay.com",
    },
    {
      id: 11,
      name: "GARY SMITH",
      email: "gary.smith@democorp.com",
    },
    {
      id: 39,
      name: "Janu Jan",
      email: "janujan@democorp.com",
    },
    {
      id: 6,
      name: "JOHN J SMITH",
      email: "admin@democorp.com",
    },
    {
      id: 3,
      name: "JOHN SMITH",
      email: "orawolfx+issues@gmail.com",
    },
    {
      id: 7,
      name: "JOHN SMITH",
      email: "john@democorp.com",
    },
    {
      id: 9,
      name: "KYLE SMITH",
      email: "kyle@democorp.com",
    },
    {
      id: 37,
      name: "Livetest",
      email: "livetest@livetest.com",
    },
    {
      id: 25,
      name: "Me",
      email: "me@limbay.com",
    },
    {
      id: 14,
      name: "MIKE MEYERS",
      email: "mike@democorp.com",
    },
    {
      id: 30,
      name: "Omg",
      email: "omg@omwwwwwg.com",
    },
    {
      id: 1,
      name: "Orawolfx+1 ",
      email: "orawolfx+1@gmail.com",
    },
    {
      id: 21,
      name: "Orawolfx+zoon",
      email: "orawolfx+zoon@gmail.com",
    },
    {
      id: 13,
      name: "PAUL PRINCE",
      email: "prince@democorp.com",
    },
    {
      id: 22,
      name: "PAUL TABAKA",
      email: "paul.tabaka1@democorp.com",
    },
    {
      id: 17,
      name: "PETRA MCDOWELL",
      email: "petric@democorp.com",
    },
    {
      id: 33,
      name: "Pmo",
      email: "pmo@pmoguys.com",
    },
    {
      id: 27,
      name: "Project Manager",
      email: "pm@limbay.com",
    },
    {
      id: 12,
      name: "RAY LUIS",
      email: "ray.luis@democorp.com",
    },
    {
      id: 38,
      name: "Ruchir.vaishnav",
      email: "ruchir.vaishnav@mortenson.com",
    },
    {
      id: 15,
      name: "SHANE SMITH",
      email: "shane@democorp.com",
    },
    {
      id: 32,
      name: "Subrat Kumar Sahoo",
      email: "subrat.kumar@democorp.com",
    },
    {
      id: 2,
      name: "Teresa ",
      email: "teresa@teresa.com",
    },
    {
      id: 35,
      name: "Test1",
      email: "test1@test1.com",
    },
    {
      id: 36,
      name: "Test2",
      email: "test2@test2.com",
    },
    {
      id: 23,
      name: "Zink",
      email: "zink@magnadadfa.com",
    },
  ];
  const [comments, setComments] = useState<any[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean>(true);
  const bottomRef = useRef<any>(null);
  var inputRef: RichTextEditorComponent | null;
  var mentionRef: any;
  const [loading, setLoading] = useState<boolean>(true);
  const [sendLoading, setSendLoading] = useState<boolean>(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  // Get Authors from Owners
  const authors: any = {};
  owners.forEach((r: any) => {
    authors[r["id"]] = r["name"];
  });

  const itemTemplate = (item: any) => {
    return (
      <div className={styles["mention-container"]}>
        <div>
          <div className={styles["mention-avatar"]}>
            {getAbbreviation(item.name)}
          </div>
        </div>
        <div className={styles["mention-content"]}>
          <p className={styles["mention-name"]}>{item.name}</p>
          <p className={styles["mention-email"]}>{item.email}</p>
        </div>
      </div>
    );
  };

  const displayTemplate = (item: any) => {
    return (
      <a href={`mailto:${item.email}`} title={item.email}>
        @{item.name}
      </a>
    );
  };

  const items = [
    "Bold",
    "Italic",
    "Underline",
    "StrikeThrough",
    "SuperScript",
    "SubScript",
    "|",
    "FontSize",
    "FontColor",
    "BackgroundColor",
    "|",
    "Formats",
    "|",
    "Alignments",
    "|",
    "NumberFormatList",
    "BulletFormatList",
  ];

  useEffect(() => {
    if (!hasPermission) {
      return;
    }

    const pusher = new Pusher("local", {
      cluster: "mt1",
      wsHost: window.location.hostname,
      wsPort: 6001,
      forceTLS: false,
    });

    const channel = pusher.subscribe("chat");
    channel.bind("App\\Events\\MessageEvent", ({ message }: any) => {
      setComments((prev: any) => [...prev, JSON.parse(message)]);

      // Move Scroll To Bottom
      setTimeout(() => {
        if (bottomRef && bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, [hasPermission]);

  useEffect(() => {
    (async function () {
      try {
        setLoading(true);
        const result: any = await request.post("comments/get", {
          id: currentProject["project_id"],
        });
        setHasPermission(result["hasPermission"]);

        if (result["hasPermission"]) {
          setComments(result["data"]);

          // Move Scroll To Bottom
          setTimeout(() => {
            if (bottomRef && bottomRef.current) {
              bottomRef.current.scrollIntoView({ behavior: "smooth" });
            }
          }, 300);
        }
      } catch (error: any) {
        messageApi.error(error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [
    currentProject["project_id"],
    currentProject["schedule_start_date"],
    currentProject["schedule_end_date"],
  ]);

  const onSend = async () => {
    if (!inputRef) return;

    const text = inputRef.getText();
    const htmlText = inputRef.getHtml();

    if (text.trim() === "") {
      return;
    }

    try {
      setSendLoading(true);
      inputRef.value = "";
      await request.post("comments/add", {
        text,
        htmlText,
        projectId: currentProject["project_id"],
      });
    } catch (error: any) {
      messageApi.error(error.message);
    } finally {
      setSendLoading(false);
    }
  };

  const onActionBegin = (args: any) => {
    if (
      args.requestType === "EnterAction" &&
      mentionRef.element.classList.contains("e-popup-open")
    ) {
      args.cancel = true;
    }
  };

  if (loading) {
    return <>loading...</>;
  }

  if (!loading && !hasPermission) {
    return (
      <div className={styles.banned}>
        <p className={styles.typo}>
          <IconBan size={16} color="#f00" />
          You're Not Assigned To This Project.
        </p>
        <p
          className={styles.back}
          onClick={() =>
            navigate(`${process.env.REACT_APP_BASE_URL || ""}/navigation`)
          }
        >
          Go Back
        </p>
      </div>
    );
  }

  return (
    <Space direction="vertical" size="small" className={styles.main}>
      {contextHolder}
      <p className={styles.project}>{currentProject["project_name"]}</p>

      <div className={styles.content}>
        {comments.map((r: any) => (
          <CommentItem
            key={r["id"]}
            author={
              profile["id"] === r["user_id"] ? "You" : authors[r["user_id"]]
            }
            content={r["html_text"]}
            datetime={r["datetime"]}
          />
        ))}
        <div ref={bottomRef}></div>
      </div>

      <RichTextEditorComponent
        ref={(ref) => (inputRef = ref)}
        height={250}
        id="mention_integration"
        toolbarSettings={{ items: items }}
        actionBegin={onActionBegin}
      >
        <Inject
          services={[
            Toolbar,
            HtmlEditor,
            Table,
            FormatPainter,
            PasteCleanup,
            QuickToolbar,
          ]}
        />
      </RichTextEditorComponent>

      <MentionComponent
        ref={(ref) => (mentionRef = ref)}
        target="#mention_integration_rte-edit-view"
        suggestionCount={999}
        showMentionChar={false}
        allowSpaces={true}
        dataSource={owners}
        fields={{ text: "name" }}
        popupWidth="250px"
        popupHeight="200px"
        itemTemplate={itemTemplate}
        displayTemplate={displayTemplate}
      ></MentionComponent>

      <Flex justify="end">
        <Button
          type="primary"
          className={styles.sendBtn}
          loading={sendLoading}
          onClick={onSend}
        >
          Comment
        </Button>
      </Flex>
    </Space>
  );
};

export default Collaboration;
